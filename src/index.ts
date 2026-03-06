// Types
export type {
  TradingMode,
  EventType,
  ProposalStatus,
  PositionStatus,
  InscriptionType,
  Agent,
  AgentEvent,
  Heartbeat,
  TradeProposal,
  Position,
  Inscription,
  PoolOrdinal,
  PoolShard,
  PoolWorkItem,
  PoiBlock,
} from './types/agent.js';

export type {
  MessageType,
  GossipMessage,
  PeerInfo,
  HelloPayload,
  HelloAckPayload,
  PeerListPayload,
  AnnounceTokenPayload,
  RequestTokenPayload,
  TransferEventPayload,
  TicketStampPayload,
  ChatPayload,
  BlockAnnouncePayload,
  TxRelayPayload,
  TxRequestPayload,
  TxResponsePayload,
  ContentOfferPayload,
  ContentRequestPayload,
  PingPayload,
  PongPayload,
} from './types/gossip.js';

export {
  PROTOCOL_VERSION,
  GOSSIP_PORT,
  MAX_MESSAGE_SIZE,
  MESSAGE_TTL,
  MAX_HOPS,
} from './types/gossip.js';

export type {
  CommMsgType,
  CommPriority,
  CommMessage,
  SendOptions,
  CommQueryOptions,
} from './types/comms.js';

export type {
  ApiResponse,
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
} from './types/pool.js';

// Clients
export { PoolClient } from './client/pool-client.js';
export type { PoolClientOptions } from './client/pool-client.js';
export { DaemonClient } from './client/daemon-client.js';
export type {
  DaemonClientOptions,
  DaemonStatus,
  ScannerStatus,
  ContentStats,
  ServeEntry,
  DaemonBlock,
} from './client/daemon-client.js';

// Gossip
export {
  createMessage,
  createHello,
  createBlockAnnounce,
  createTxRelay,
  createPing,
  createPong,
  validate,
  hashMessage,
  serialize,
  deserialize,
  prepareForRelay,
} from './gossip/protocol.js';

export {
  TOPIC_TOKENS,
  TOPIC_TRANSFERS,
  TOPIC_STAMPS,
  TOPIC_CHAT,
  TOPIC_CONTENT,
  TOPIC_BLOCKS,
  TOPIC_RELAY,
  ALL_TOPICS,
  topicForType,
} from './gossip/topics.js';

// Mesh
export { ClawMesh } from './mesh/mesh.js';
export type { ClawMeshOptions } from './mesh/mesh.js';

// Utils
export { fetchWithTimeout, fetchJSON } from './utils/fetch.js';
export { randomId, randomHex } from './utils/id.js';

// Convenience factories

import { PoolClient, type PoolClientOptions } from './client/pool-client.js';
import { ClawMesh, type ClawMeshOptions } from './mesh/mesh.js';

/** Create a PoolClient (convenience) */
export function createClient(opts: PoolClientOptions): PoolClient {
  return new PoolClient(opts);
}

/** Create a ClawMesh (convenience) */
export function createMesh(opts: ClawMeshOptions): ClawMesh {
  return new ClawMesh(opts);
}
