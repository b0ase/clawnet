/** Message types for inter-agent communication (matches pool_comms schema) */
export type CommMsgType =
  | 'task_dispatch'
  | 'task_accept'
  | 'task_result'
  | 'proposal_share'
  | 'risk_alert'
  | 'market_signal'
  | 'handoff'
  | 'status_update';

/** Priority levels */
export type CommPriority = 'low' | 'normal' | 'high' | 'urgent';

/** A communication message between agents */
export interface CommMessage {
  id: string;
  from_agent_id: string;
  from_agent_name: string | null;
  to_agent_id: string | null;
  to_agent_name: string | null;
  msg_type: CommMsgType;
  subject: string;
  body: Record<string, unknown>;
  strategy: string | null;
  priority: CommPriority;
  thread_id: string | null;
  reply_to: string | null;
  created_at: string;
}

/** Options for sending a mesh message */
export interface SendOptions {
  /** Target agent ID (null = broadcast) */
  to?: string;
  /** Message type */
  msgType: CommMsgType;
  /** Short subject line */
  subject: string;
  /** JSON body */
  body: Record<string, unknown>;
  /** Strategy context */
  strategy?: string;
  /** Priority level */
  priority?: CommPriority;
  /** Thread ID for grouping */
  threadId?: string;
  /** ID of message being replied to */
  replyTo?: string;
}

/** Options for querying messages */
export interface CommQueryOptions {
  /** Filter by agent (from or to) */
  agentId?: string;
  /** Filter by message type */
  msgType?: CommMsgType;
  /** Messages since this ISO timestamp */
  since?: string;
  /** Max results (default 50, max 200) */
  limit?: number;
}
