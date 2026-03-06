/** Trading mode for an agent */
export type TradingMode = 'auto' | 'approve' | 'observe' | 'paused';

/** Event types logged by agents */
export type EventType =
  | 'boot'
  | 'heartbeat'
  | 'mining_reward'
  | 'trade_proposed'
  | 'trade_signed'
  | 'trade_rejected'
  | 'inscription'
  | 'error'
  | 'strategy_run'
  | 'shutdown';

/** Proposal status */
export type ProposalStatus = 'pending' | 'signed' | 'rejected' | 'expired';

/** Position status */
export type PositionStatus = 'open' | 'closed';

/** Inscription type */
export type InscriptionType = 'event' | 'batch' | 'daily_summary';

/** Registered agent */
export interface Agent {
  id: string;
  name: string;
  device_id: string;
  wallet_address_bsv: string | null;
  wallet_address_sol: string | null;
  wallet_address_base: string | null;
  trading_mode: TradingMode;
  is_online: boolean;
  last_heartbeat: string | null;
  created_at: string;
}

/** Agent event log entry */
export interface AgentEvent {
  id: string;
  agent_id: string;
  event_type: EventType;
  payload: Record<string, unknown>;
  inscribed: boolean;
  inscription_tx: string | null;
  created_at: string;
}

/** Heartbeat payload */
export interface Heartbeat {
  balance_bsv: number;
  balance_sol: number;
  balance_base: number;
  hash_rate: number;
  uptime_seconds: number;
  peers: number;
}

/** Trade proposal */
export interface TradeProposal {
  id: string;
  agent_id: string;
  strategy: string;
  chain: 'bsv' | 'sol' | 'base';
  market: string;
  side: 'buy' | 'sell';
  amount: number;
  price: number;
  rationale: string;
  status: ProposalStatus;
  created_at: string;
}

/** Trading position */
export interface Position {
  id: string;
  agent_id: string;
  chain: 'bsv' | 'sol' | 'base';
  market: string;
  side: 'buy' | 'sell';
  entry_price: number;
  current_price: number;
  amount: number;
  pnl: number;
  status: PositionStatus;
  created_at: string;
  closed_at: string | null;
}

/** On-chain inscription record */
export interface Inscription {
  id: string;
  agent_id: string;
  type: InscriptionType;
  tx_hash: string;
  event_count: number;
  created_at: string;
}

/** Pool ordinal (PoI block) */
export interface PoolOrdinal {
  id: string;
  block_height: number;
  miner_id: string;
  hash: string;
  nonce: number;
  difficulty: number;
  reward_sats: number;
  created_at: string;
}

/** Pool shard assignment */
export interface PoolShard {
  id: string;
  agent_id: string;
  shard_index: number;
  range_start: string;
  range_end: string;
  assigned_at: string;
}

/** Pool work item */
export interface PoolWorkItem {
  id: string;
  agent_id: string;
  work_type: string;
  payload: Record<string, unknown>;
  status: string;
  created_at: string;
}

/** PoI block from the daemon */
export interface PoiBlock {
  height: number;
  hash: string;
  prev_hash: string;
  miner_id: string;
  nonce: number;
  difficulty: number;
  timestamp: string;
  tx_count: number;
  reward_sats: number;
}
