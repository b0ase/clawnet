import { PoolClient } from '../client/pool-client.js';
import type { CommMessage, CommMsgType, SendOptions } from '../types/comms.js';
import { Poller } from './poller.js';

type MessageHandler = (msg: CommMessage) => void;

export interface ClawMeshOptions {
  /** Agent ID for this mesh node */
  agentId: string;
  /** Agent name (for display) */
  agentName?: string;
  /** Pool client instance */
  pool: PoolClient;
  /** Polling interval in ms (default 3000) */
  pollInterval?: number;
}

/**
 * ClawMesh — agent-to-agent messaging over the pool API.
 *
 * Uses polling (not WebSockets) since the pool runs on Next.js edge.
 * Messages are stored in pool_comms and polled at configurable intervals.
 */
export class ClawMesh {
  private agentId: string;
  private agentName: string;
  private pool: PoolClient;
  private poller: Poller;
  private handlers = new Map<string, Set<MessageHandler>>();
  private lastPollTime: string | null = null;

  constructor(opts: ClawMeshOptions) {
    this.agentId = opts.agentId;
    this.agentName = opts.agentName ?? opts.agentId;
    this.pool = opts.pool;
    this.poller = new Poller(() => this.poll(), opts.pollInterval ?? 3000);
  }

  /** Start polling for messages */
  start(): void {
    this.poller.start();
  }

  /** Stop polling */
  stop(): void {
    this.poller.stop();
  }

  /** Whether the mesh is actively polling */
  get active(): boolean {
    return this.poller.running;
  }

  /** Send a message to a specific agent */
  async send(opts: SendOptions): Promise<string> {
    const { id } = await this.pool.sendComm(this.agentId, {
      to_agent_id: opts.to,
      msg_type: opts.msgType,
      subject: opts.subject,
      body: opts.body,
      strategy: opts.strategy,
      priority: opts.priority,
      thread_id: opts.threadId,
      reply_to: opts.replyTo,
    });
    return id;
  }

  /** Broadcast a message to all agents (no to_agent_id) */
  async broadcast(opts: Omit<SendOptions, 'to'>): Promise<string> {
    return this.send({ ...opts, to: undefined });
  }

  /** Reply to a specific message */
  async reply(
    originalMsg: CommMessage,
    msgType: CommMsgType,
    subject: string,
    body: Record<string, unknown>,
  ): Promise<string> {
    return this.send({
      to: originalMsg.from_agent_id,
      msgType,
      subject,
      body,
      threadId: originalMsg.thread_id ?? originalMsg.id,
      replyTo: originalMsg.id,
    });
  }

  /** Register a handler for a specific message type (or '*' for all) */
  on(msgType: CommMsgType | '*', handler: MessageHandler): void {
    const key = msgType;
    if (!this.handlers.has(key)) this.handlers.set(key, new Set());
    this.handlers.get(key)!.add(handler);
  }

  /** Remove a handler */
  off(msgType: CommMsgType | '*', handler: MessageHandler): void {
    this.handlers.get(msgType)?.delete(handler);
  }

  /** Get messages in a thread */
  async thread(threadId: string): Promise<CommMessage[]> {
    // Fetch all and filter by thread_id (pool API doesn't have thread filter yet)
    const result = await this.pool.getComms(this.agentId, { limit: 200 });
    return result.comms.filter((m) => m.thread_id === threadId);
  }

  /** Get list of recently active peer agent IDs */
  async peers(): Promise<string[]> {
    const result = await this.pool.getComms(this.agentId, { limit: 100 });
    const peerSet = new Set<string>();
    for (const msg of result.comms) {
      if (msg.from_agent_id !== this.agentId) peerSet.add(msg.from_agent_id);
      if (msg.to_agent_id && msg.to_agent_id !== this.agentId) peerSet.add(msg.to_agent_id);
    }
    return Array.from(peerSet);
  }

  /** Poll for new messages and dispatch to handlers */
  private async poll(): Promise<void> {
    const opts: { limit?: number; since?: string } = { limit: 50 };
    if (this.lastPollTime) opts.since = this.lastPollTime;

    const result = await this.pool.getComms(this.agentId, opts);

    for (const msg of result.comms) {
      if (!this.poller.dedupe(msg.id)) continue;

      // Update high-water mark
      if (!this.lastPollTime || msg.created_at > this.lastPollTime) {
        this.lastPollTime = msg.created_at;
      }

      // Dispatch to type-specific handlers
      const typeHandlers = this.handlers.get(msg.msg_type);
      if (typeHandlers) {
        for (const handler of typeHandlers) handler(msg);
      }

      // Dispatch to wildcard handlers
      const allHandlers = this.handlers.get('*');
      if (allHandlers) {
        for (const handler of allHandlers) handler(msg);
      }
    }
  }
}
