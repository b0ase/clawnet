import type {
  GossipMessage,
  MessageType,
  HelloPayload,
  BlockAnnouncePayload,
  TxRelayPayload,
  PingPayload,
} from '../types/gossip.js';
import { PROTOCOL_VERSION, MESSAGE_TTL, MAX_HOPS, MAX_MESSAGE_SIZE } from '../types/gossip.js';
import { randomId } from '../utils/id.js';

/** Create a gossip message envelope */
export function createMessage(
  type: MessageType,
  senderId: string,
  payload: unknown,
): GossipMessage {
  return {
    id: randomId(),
    type,
    version: PROTOCOL_VERSION,
    sender_id: senderId,
    timestamp: Date.now(),
    ttl: MESSAGE_TTL,
    hops: 0,
    payload,
    signature: '',
  };
}

/** Create a HELLO message */
export function createHello(
  senderId: string,
  payload: HelloPayload,
): GossipMessage {
  return createMessage('HELLO', senderId, payload);
}

/** Create a BLOCK_ANNOUNCE message */
export function createBlockAnnounce(
  senderId: string,
  payload: BlockAnnouncePayload,
): GossipMessage {
  return createMessage('BLOCK_ANNOUNCE', senderId, payload);
}

/** Create a TX_RELAY message */
export function createTxRelay(
  senderId: string,
  payload: TxRelayPayload,
): GossipMessage {
  return createMessage('TX_RELAY', senderId, payload);
}

/** Create a PING message */
export function createPing(senderId: string): GossipMessage {
  const nonce = Math.floor(Math.random() * 2 ** 32);
  return createMessage('PING', senderId, { nonce } satisfies PingPayload);
}

/** Create a PONG response */
export function createPong(senderId: string, nonce: number): GossipMessage {
  return createMessage('PONG', senderId, { nonce });
}

/** Validate a gossip message. Returns error string or null if valid. */
export function validate(msg: GossipMessage): string | null {
  if (!msg.id) return 'missing message id';
  if (!msg.type) return 'missing message type';
  if (!msg.version) return 'missing version';
  if (!msg.sender_id) return 'missing sender_id';
  if (!msg.timestamp || msg.timestamp <= 0) return 'invalid timestamp';
  if (msg.ttl <= 0) return 'message expired (ttl <= 0)';
  if (msg.hops > MAX_HOPS) return `exceeded max hops (${msg.hops} > ${MAX_HOPS})`;

  const serialized = serialize(msg);
  if (serialized.length > MAX_MESSAGE_SIZE) {
    return `message too large (${serialized.length} > ${MAX_MESSAGE_SIZE})`;
  }

  // Check if message is too old (TTL is in seconds)
  const ageSeconds = (Date.now() - msg.timestamp) / 1000;
  if (ageSeconds > msg.ttl) return 'message expired (age > ttl)';

  return null;
}

/** SHA-256 hash of a message for deduplication. Uses Web Crypto API. */
export async function hashMessage(msg: GossipMessage): Promise<string> {
  const data = new TextEncoder().encode(`${msg.id}:${msg.sender_id}:${msg.timestamp}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = new Uint8Array(hashBuffer);
  return Array.from(hashArray, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Serialize a gossip message to JSON string */
export function serialize(msg: GossipMessage): string {
  return JSON.stringify(msg);
}

/** Deserialize a JSON string to a gossip message */
export function deserialize(data: string): GossipMessage {
  return JSON.parse(data) as GossipMessage;
}

/**
 * Prepare a message for relay: increment hops, decrement TTL by elapsed time.
 * Returns null if the message should not be relayed (expired or max hops).
 */
export function prepareForRelay(msg: GossipMessage): GossipMessage | null {
  const ageSeconds = (Date.now() - msg.timestamp) / 1000;
  const remainingTTL = msg.ttl - ageSeconds;

  if (remainingTTL <= 0) return null;
  if (msg.hops + 1 > MAX_HOPS) return null;

  return {
    ...msg,
    hops: msg.hops + 1,
    ttl: Math.floor(remainingTTL),
  };
}
