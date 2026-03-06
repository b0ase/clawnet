import { fetchJSON } from '../utils/fetch.js';

/** Scanner status from the ClawMiner daemon */
export interface ScannerStatus {
  running: boolean;
  current_height: number;
  target_height: number;
  progress_pct: number;
  tokens_found: number;
  last_scan_time: string;
}

/** Daemon node status */
export interface DaemonStatus {
  uptime_ms: number;
  peers: {
    connected: number;
    known: number;
  };
  scanner: ScannerStatus;
  version: string;
  node_id: string;
}

/** Content statistics */
export interface ContentStats {
  total_items: number;
  total_bytes: number;
  total_serves: number;
  total_revenue_sats: number;
}

/** Content serve entry */
export interface ServeEntry {
  id: string;
  token_id: string;
  requester_address: string;
  revenue_sats: number;
  txid: string;
  served_at: string;
}

/** PoI block from the daemon */
export interface DaemonBlock {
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

export interface DaemonClientOptions {
  /** Daemon base URL (e.g. http://localhost:4020) */
  baseUrl: string;
  /** Request timeout in ms (default 5000) */
  timeout?: number;
}

/**
 * Typed HTTP client for the local ClawMiner Go daemon.
 * Different trust boundary from PoolClient — talks to localhost.
 */
export class DaemonClient {
  private base: string;
  private timeout: number;

  constructor(opts: DaemonClientOptions) {
    this.base = opts.baseUrl.replace(/\/$/, '');
    this.timeout = opts.timeout ?? 5000;
  }

  private opts(): RequestInit & { timeout: number } {
    return { timeout: this.timeout };
  }

  /** Get daemon status */
  async getStatus(): Promise<DaemonStatus> {
    return fetchJSON(`${this.base}/status`, this.opts());
  }

  /** Get PoI blocks */
  async getBlocks(opts?: { limit?: number; offset?: number }): Promise<DaemonBlock[]> {
    const params = new URLSearchParams();
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.offset) params.set('offset', String(opts.offset));
    const qs = params.toString();
    return fetchJSON(`${this.base}/api/blocks${qs ? `?${qs}` : ''}`, this.opts());
  }

  /** Get block count */
  async getBlockCount(): Promise<{ total: number; own: number }> {
    return fetchJSON(`${this.base}/api/blocks/count`, this.opts());
  }

  /** Get content statistics */
  async getContentStats(): Promise<ContentStats> {
    return fetchJSON(`${this.base}/api/content/stats`, this.opts());
  }

  /** Get content serve log */
  async getContentServes(): Promise<ServeEntry[]> {
    return fetchJSON(`${this.base}/api/content/serves`, this.opts());
  }

  /** Get scanner status */
  async getScannerStatus(): Promise<ScannerStatus> {
    return fetchJSON(`${this.base}/api/scanner/status`, this.opts());
  }
}
