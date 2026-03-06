import type { MessageType } from '../types/gossip.js';

/** GossipSub topic constants — match Go daemon */
export const TOPIC_TOKENS = '$402/tokens/v1';
export const TOPIC_TRANSFERS = '$402/transfers/v1';
export const TOPIC_STAMPS = '$402/stamps/v1';
export const TOPIC_CHAT = '$402/chat/v1';
export const TOPIC_CONTENT = '$402/content/v1';
export const TOPIC_BLOCKS = '$402/blocks/v1';
export const TOPIC_RELAY = '$402/relay/v1';

/** All topics */
export const ALL_TOPICS = [
  TOPIC_TOKENS,
  TOPIC_TRANSFERS,
  TOPIC_STAMPS,
  TOPIC_CHAT,
  TOPIC_CONTENT,
  TOPIC_BLOCKS,
  TOPIC_RELAY,
] as const;

/** Map message type to its GossipSub topic */
export function topicForType(mt: MessageType): string {
  switch (mt) {
    case 'ANNOUNCE_TOKEN':
    case 'REQUEST_TOKEN':
    case 'TOKEN_DATA':
    case 'HOLDER_UPDATE':
      return TOPIC_TOKENS;
    case 'TRANSFER_EVENT':
      return TOPIC_TRANSFERS;
    case 'TICKET_STAMP':
      return TOPIC_STAMPS;
    case 'CHAT_MESSAGE':
      return TOPIC_CHAT;
    case 'CONTENT_REQUEST':
    case 'CONTENT_OFFER':
      return TOPIC_CONTENT;
    case 'BLOCK_ANNOUNCE':
      return TOPIC_BLOCKS;
    case 'TX_RELAY':
    case 'TX_REQUEST':
    case 'TX_RESPONSE':
      return TOPIC_RELAY;
    // HELLO, HELLO_ACK, PEER_LIST_REQUEST, PEER_LIST, PING, PONG
    default:
      return TOPIC_TOKENS;
  }
}
