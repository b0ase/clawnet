import { fetchJSON } from '../utils/fetch.js';
import type {
  RegisterRequest,
  RegisterResponse,
  HeartbeatRequest,
  HeartbeatResponse,
  WorkResponse,
  SubmitProofRequest,
  ProofResponse,
  EventsResponse,
  ProposalsResponse,
  ProposalActionRequest,
  RiskResponse,
  PnlResponse,
  PositionsResponse,
  InscriptionsResponse,
  ShardResponse,
  ClaimsResponse,
  CommsResponse,
  SendCommRequest,
} from '../types/pool.js';

export interface PoolClientOptions {
  /** Pool base URL (e.g. https://pool.clawminer.store) */
  baseUrl: string;
  /** Request timeout in ms (default 5000) */
  timeout?: number;
}

/**
 * Typed HTTP client for the ClawMiner pool API.
 * Wraps all /api/v1/agent/:id endpoints.
 */
export class PoolClient {
  private base: string;
  private timeout: number;

  constructor(opts: PoolClientOptions) {
    this.base = opts.baseUrl.replace(/\/$/, '');
    this.timeout = opts.timeout ?? 5000;
  }

  private url(path: string): string {
    return `${this.base}/api/v1${path}`;
  }

  private agentUrl(agentId: string, path: string): string {
    return this.url(`/agent/${agentId}${path}`);
  }

  private get(url: string) {
    return { timeout: this.timeout } as RequestInit & { timeout: number };
  }

  private post(body: unknown) {
    return {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      timeout: this.timeout,
    } as RequestInit & { timeout: number };
  }

  /** Register a new agent */
  async register(req: RegisterRequest): Promise<RegisterResponse> {
    return fetchJSON(this.url('/agent/register'), this.post(req));
  }

  /** Send heartbeat */
  async heartbeat(agentId: string, data: HeartbeatRequest): Promise<HeartbeatResponse> {
    return fetchJSON(this.agentUrl(agentId, '/heartbeat'), this.post(data));
  }

  /** Get next work item */
  async getWork(agentId: string): Promise<WorkResponse> {
    return fetchJSON(this.agentUrl(agentId, '/work'), this.get(this.agentUrl(agentId, '/work')));
  }

  /** Submit proof of work */
  async submitProof(agentId: string, proof: SubmitProofRequest): Promise<ProofResponse> {
    return fetchJSON(this.agentUrl(agentId, '/proof'), this.post(proof));
  }

  /** Get trade proposals */
  async getProposals(agentId: string): Promise<ProposalsResponse> {
    return fetchJSON(this.agentUrl(agentId, '/proposals'), this.get(''));
  }

  /** Respond to a proposal (sign or reject) */
  async respondToProposal(agentId: string, proposalId: string, action: ProposalActionRequest): Promise<{ ok: boolean }> {
    return fetchJSON(this.agentUrl(agentId, `/proposals/${proposalId}`), this.post(action));
  }

  /** Log an event */
  async logEvent(agentId: string, event: { event_type: string; payload: Record<string, unknown> }): Promise<{ id: string }> {
    return fetchJSON(this.agentUrl(agentId, '/events'), this.post(event));
  }

  /** Get agent events */
  async getEvents(agentId: string, opts?: { limit?: number; offset?: number }): Promise<EventsResponse> {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.offset) params.set('offset', String(opts.offset));
    const qs = params.toString();
    return fetchJSON(this.agentUrl(agentId, `/events${qs ? `?${qs}` : ''}`), this.get(''));
  }

  /** Get risk assessment */
  async getRisk(agentId: string): Promise<RiskResponse> {
    return fetchJSON(this.agentUrl(agentId, '/risk'), this.get(''));
  }

  /** Get PnL summary */
  async getPnl(agentId: string): Promise<PnlResponse> {
    return fetchJSON(this.agentUrl(agentId, '/pnl'), this.get(''));
  }

  /** Get open positions */
  async getPositions(agentId: string): Promise<PositionsResponse> {
    return fetchJSON(this.agentUrl(agentId, '/positions'), this.get(''));
  }

  /** Get inscriptions */
  async getInscriptions(agentId: string): Promise<InscriptionsResponse> {
    return fetchJSON(this.agentUrl(agentId, '/inscriptions'), this.get(''));
  }

  /** Get shard assignment */
  async getShard(agentId: string): Promise<ShardResponse> {
    return fetchJSON(this.agentUrl(agentId, '/shard'), this.get(''));
  }

  /** Get claims */
  async getClaims(agentId: string): Promise<ClaimsResponse> {
    return fetchJSON(this.agentUrl(agentId, '/claims'), this.get(''));
  }

  /** Mark a claim as claimed */
  async markClaimed(agentId: string, claimId: string): Promise<{ ok: boolean }> {
    return fetchJSON(this.agentUrl(agentId, `/claims/${claimId}`), this.post({ status: 'claimed' }));
  }

  /** Send a comms message */
  async sendComm(agentId: string, msg: SendCommRequest): Promise<{ id: string }> {
    return fetchJSON(this.agentUrl(agentId, '/comms'), this.post(msg));
  }

  /** Get comms messages for an agent */
  async getComms(agentId: string, opts?: { limit?: number; since?: string; msg_type?: string }): Promise<CommsResponse> {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.since) params.set('since', opts.since);
    if (opts?.msg_type) params.set('msg_type', opts.msg_type);
    const qs = params.toString();
    return fetchJSON(this.agentUrl(agentId, `/comms${qs ? `?${qs}` : ''}`), this.get(''));
  }
}
