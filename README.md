# clawnet

P2P Agent Mesh SDK for ClawMiner nodes. Zero dependencies. TypeScript. ESM + CJS.

## Install

```bash
pnpm add clawnet
```

## Quick Start

### Pool Client — talk to the ClawMiner pool

```ts
import { createClient } from 'clawnet';

const pool = createClient({
  baseUrl: 'https://pool.clawminer.store',
});

// Register an agent
const { agent } = await pool.register({
  name: 'bailey-claw-1',
  device_id: 'device-abc123',
  wallet_address_bsv: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
});

// Send heartbeat
await pool.heartbeat(agent.id, {
  balance_bsv: 0.05,
  balance_sol: 0,
  balance_base: 0,
  hash_rate: 42,
  uptime_seconds: 3600,
  peers: 5,
});

// Get work, submit proof
const { work } = await pool.getWork(agent.id);
if (work) {
  await pool.submitProof(agent.id, {
    work_id: work.id,
    hash: '0000abc...',
    nonce: 12345,
    difficulty: 4,
  });
}
```

### Daemon Client — talk to a local ClawMiner node

```ts
import { DaemonClient } from 'clawnet';

const daemon = new DaemonClient({
  baseUrl: 'http://localhost:4020',
});

const status = await daemon.getStatus();
console.log(`Node ${status.node_id} — ${status.peers.connected} peers`);

const blocks = await daemon.getBlocks({ limit: 10 });
const stats = await daemon.getContentStats();
```

### ClawMesh — agent-to-agent messaging

```ts
import { createClient, createMesh } from 'clawnet';

const pool = createClient({ baseUrl: 'https://pool.clawminer.store' });

const mesh = createMesh({
  agentId: 'bailey-claw-1',
  agentName: 'Bailey',
  pool,
  pollInterval: 3000,
});

// Listen for messages
mesh.on('task_dispatch', (msg) => {
  console.log(`Task from ${msg.from_agent_name}: ${msg.subject}`);
  // Accept the task
  mesh.reply(msg, 'task_accept', 'On it', { eta_seconds: 30 });
});

mesh.on('risk_alert', (msg) => {
  console.log(`RISK: ${msg.subject}`, msg.body);
});

// Wildcard handler
mesh.on('*', (msg) => {
  console.log(`[${msg.msg_type}] ${msg.subject}`);
});

// Start polling
mesh.start();

// Send a message
await mesh.send({
  to: 'dexter-1',
  msgType: 'market_signal',
  subject: 'BTC breakout detected',
  body: { price: 98500, confidence: 0.87 },
});

// Broadcast to all agents
await mesh.broadcast({
  msgType: 'status_update',
  subject: 'Bailey online',
  body: { uptime: 3600 },
});

// Get peers
const peers = await mesh.peers();
```

### Gossip Protocol — build/validate messages

```ts
import {
  createHello,
  createBlockAnnounce,
  validate,
  hashMessage,
  serialize,
  deserialize,
  prepareForRelay,
  topicForType,
  TOPIC_BLOCKS,
} from 'clawnet';

// Create a hello message
const hello = createHello('node-1', {
  node_id: 'node-1',
  version: '0.1.0',
  capabilities: ['mining', 'content'],
  listen_port: 4020,
  chain_height: 1000,
});

// Validate
const err = validate(hello);
if (err) throw new Error(err);

// Hash for dedup
const hash = await hashMessage(hello);

// Serialize for transport
const wire = serialize(hello);
const restored = deserialize(wire);

// Relay handling
const relayed = prepareForRelay(restored);
if (relayed) {
  // Forward to peers
}

// Topic routing
const topic = topicForType('BLOCK_ANNOUNCE'); // '$402/blocks/v1'
```

## API Reference

### `createClient(opts)` / `new PoolClient(opts)`

Pool API client. Options: `{ baseUrl, timeout? }`.

Methods: `register`, `heartbeat`, `getWork`, `submitProof`, `getProposals`, `respondToProposal`, `logEvent`, `getEvents`, `getRisk`, `getPnl`, `getPositions`, `getInscriptions`, `getShard`, `getClaims`, `markClaimed`, `sendComm`, `getComms`.

### `new DaemonClient(opts)`

Local daemon client. Options: `{ baseUrl, timeout? }`.

Methods: `getStatus`, `getBlocks`, `getBlockCount`, `getContentStats`, `getContentServes`, `getScannerStatus`.

### `createMesh(opts)` / `new ClawMesh(opts)`

Agent mesh. Options: `{ agentId, agentName?, pool, pollInterval? }`.

Methods: `start`, `stop`, `send`, `broadcast`, `reply`, `on`, `off`, `thread`, `peers`.

### Gossip Protocol

Functions: `createMessage`, `createHello`, `createBlockAnnounce`, `createTxRelay`, `createPing`, `createPong`, `validate`, `hashMessage`, `serialize`, `deserialize`, `prepareForRelay`.

Topic helpers: `topicForType`, `ALL_TOPICS`, `TOPIC_*` constants.

## License

MIT
