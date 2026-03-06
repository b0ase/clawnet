/** Protocol constants — match Go daemon */
export const PROTOCOL_VERSION = '0.1.0';
export const GOSSIP_PORT = 4020;
export const MAX_MESSAGE_SIZE = 64 * 1024; // 64KB
export const MESSAGE_TTL = 300; // 5 minutes
export const MAX_HOPS = 10;

/** All gossip message types */
export type MessageType =
  | 'HELLO'
  | 'HELLO_ACK'
  | 'PEER_LIST_REQUEST'
  | 'PEER_LIST'
  | 'ANNOUNCE_TOKEN'
  | 'REQUEST_TOKEN'
  | 'TOKEN_DATA'
  | 'TRANSFER_EVENT'
  | 'HOLDER_UPDATE'
  | 'CONTENT_REQUEST'
  | 'CONTENT_OFFER'
  | 'TICKET_STAMP'
  | 'CHAT_MESSAGE'
  | 'BLOCK_ANNOUNCE'
  | 'TX_RELAY'
  | 'TX_REQUEST'
  | 'TX_RESPONSE'
  | 'PING'
  | 'PONG';

/** Gossip message envelope */
export interface GossipMessage {
  id: string;
  type: MessageType;
  version: string;
  sender_id: string;
  timestamp: number;
  ttl: number;
  hops: number;
  payload: unknown;
  signature: string;
}

/** Peer info shared in PEER_LIST */
export interface PeerInfo {
  id: string;
  addresses: string[];
  version: string;
  capabilities: string[];
}

/** HELLO payload */
export interface HelloPayload {
  node_id: string;
  version: string;
  capabilities: string[];
  listen_port: number;
  chain_height: number;
}

/** HELLO_ACK payload */
export interface HelloAckPayload {
  node_id: string;
  version: string;
  accepted: boolean;
  peers: PeerInfo[];
}

/** PEER_LIST payload */
export interface PeerListPayload {
  peers: PeerInfo[];
}

/** ANNOUNCE_TOKEN payload */
export interface AnnounceTokenPayload {
  token_id: string;
  symbol: string;
  total_supply: number;
  decimals: number;
  mime_type: string;
}

/** REQUEST_TOKEN payload */
export interface RequestTokenPayload {
  token_id: string;
}

/** TRANSFER_EVENT payload */
export interface TransferEventPayload {
  token_id: string;
  from: string;
  to: string;
  amount: number;
  tx_hash: string;
}

/** TICKET_STAMP payload */
export interface TicketStampPayload {
  token_id: string;
  content_hash: string;
  requester: string;
  amount: number;
  tx_hash: string;
}

/** CHAT_MESSAGE payload */
export interface ChatPayload {
  from: string;
  channel: string;
  message: string;
}

/** BLOCK_ANNOUNCE payload */
export interface BlockAnnouncePayload {
  height: number;
  hash: string;
  prev_hash: string;
  miner_id: string;
  nonce: number;
  difficulty: number;
  timestamp: number;
  tx_count: number;
  reward_sats: number;
}

/** TX_RELAY payload */
export interface TxRelayPayload {
  tx_hash: string;
  raw_tx: string;
  fee_sats: number;
}

/** TX_REQUEST payload */
export interface TxRequestPayload {
  tx_hash: string;
}

/** TX_RESPONSE payload */
export interface TxResponsePayload {
  tx_hash: string;
  raw_tx: string;
  found: boolean;
}

/** CONTENT_OFFER payload */
export interface ContentOfferPayload {
  content_hash: string;
  mime_type: string;
  size_bytes: number;
  price_sats: number;
}

/** CONTENT_REQUEST payload */
export interface ContentRequestPayload {
  content_hash: string;
  requester_address: string;
}

/** PING payload */
export interface PingPayload {
  nonce: number;
}

/** PONG payload */
export interface PongPayload {
  nonce: number;
}
