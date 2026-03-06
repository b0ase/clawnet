import type { Agent, AgentEvent, Heartbeat, TradeProposal, Position, Inscription, PoolShard, PoolWorkItem } from './agent.js';
import type { CommMessage } from './comms.js';

/** Standard API response wrapper */
export interface ApiResponse<T> {
  data: T;
  error?: string;
}

/** Registration request */
export interface RegisterRequest {
  name: string;
  device_id: string;
  wallet_address_bsv?: string;
  wallet_address_sol?: string;
  wallet_address_base?: string;
}

/** Registration response */
export interface RegisterResponse {
  agent: Agent;
}

/** Heartbeat request */
export interface HeartbeatRequest extends Heartbeat {
  // Heartbeat fields sent as-is
}

/** Heartbeat response */
export interface HeartbeatResponse {
  ok: boolean;
}

/** Work response */
export interface WorkResponse {
  work: PoolWorkItem | null;
}

/** Proof submission request */
export interface SubmitProofRequest {
  work_id: string;
  hash: string;
  nonce: number;
  difficulty: number;
}

/** Proof submission response */
export interface ProofResponse {
  accepted: boolean;
  block_height?: number;
  reward_sats?: number;
}

/** Events response */
export interface EventsResponse {
  events: AgentEvent[];
  total: number;
}

/** Proposals response */
export interface ProposalsResponse {
  proposals: TradeProposal[];
}

/** Proposal action request */
export interface ProposalActionRequest {
  action: 'sign' | 'reject';
}

/** Risk assessment response */
export interface RiskResponse {
  risk_score: number;
  factors: Record<string, number>;
}

/** PnL response */
export interface PnlResponse {
  total_pnl: number;
  positions: Position[];
}

/** Positions response */
export interface PositionsResponse {
  positions: Position[];
}

/** Inscriptions response */
export interface InscriptionsResponse {
  inscriptions: Inscription[];
}

/** Shard response */
export interface ShardResponse {
  shard: PoolShard | null;
}

/** Claims response */
export interface ClaimsResponse {
  claims: Array<{
    id: string;
    agent_id: string;
    amount_sats: number;
    status: string;
    created_at: string;
  }>;
}

/** Comms response */
export interface CommsResponse {
  comms: CommMessage[];
  total: number;
}

/** Send comm request */
export interface SendCommRequest {
  to_agent_id?: string;
  msg_type: string;
  subject: string;
  body: Record<string, unknown>;
  strategy?: string;
  priority?: string;
  thread_id?: string;
  reply_to?: string;
}
