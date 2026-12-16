export type Chain = "ethereum" | "base" | "polygon";

export interface ChainConfig {
  chainId: number;
  slug: string;
  endpoint: string;
  fallbacks: string[];
}

export const CHAINS: Record<Chain, ChainConfig> = {
  ethereum: { chainId: 1, slug: "eth", endpoint: "https://eth.api.pocket.network", fallbacks: [] },
  base: { chainId: 8453, slug: "base", endpoint: "https://base.api.pocket.network", fallbacks: [] },
  polygon: { chainId: 137, slug: "poly", endpoint: "https://poly.api.pocket.network", fallbacks: [] },
};

type RpcId = number;
export interface RpcRequest { jsonrpc: "2.0"; id: RpcId; method: string; params: unknown[]; }
export interface RpcError { code: number; message: string; data?: unknown; }
export interface RpcResponse<T> { jsonrpc: "2.0"; id: RpcId; result?: T; error?: RpcError; }
export interface RequestOptions { timeoutMs?: number; retries?: number; signal?: AbortSignal; }
export interface ClientOptions extends RequestOptions {
  endpoints?: Partial<Record<Chain, string[]>>;
  fetchImpl?: typeof fetch;
}
export interface Block { number: string; hash: string; timestamp: string; [key: string]: unknown; }
export interface LogFilter { address?: string | string[]; topics?: (string | string[] | null)[]; fromBlock?: string; toBlock?: string; }

const HEX = /^0x[0-9a-f]+$/i;
function hexQuantity(value: number | bigint): string { return `0x${value.toString(16)}`; }
function assertAddress(address: string): void { if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error(`Invalid EVM address: ${address}`); }
function padWord(value: string): string { return value.replace(/^0x/, "").padStart(64, "0"); }
function encodeAddress(address: string): string { assertAddress(address); return padWord(address); }
function decodeUint256(data: string): bigint { if (!HEX.test(data)) throw new Error(`Expected hex uint256, received ${data}`); return BigInt(data); }
function decodeAddress(data: string): string { return `0x${data.slice(-40)}`; }
function decodeString(data: string): string {
  const raw = data.slice(2);
  const offset = Number(BigInt(`0x${raw.slice(0, 64)}`)) * 2;
  const length = Number(BigInt(`0x${raw.slice(offset, offset + 64)}`));
  return Buffer.from(raw.slice(offset + 64, offset + 64 + length * 2), "hex").toString("utf8");
}

export class RpcErrorResponse extends Error {
  constructor(public readonly rpc: RpcError, public readonly method: string) { super(`${method}: ${rpc.message} (${rpc.code})`); this.name = "RpcErrorResponse"; }
}
export class RpcUnavailableError extends Error {
  constructor(public readonly attempts: { endpoint: string; error: string }[]) { super(`All RPC endpoints failed: ${attempts.map(a => a.endpoint).join(", ")}`); this.name = "RpcUnavailableError"; }
}

export class PocketRpcClient {
  readonly chain: Chain;
  readonly config: ChainConfig;
  private readonly endpoints: string[];
  private readonly options: Required<Pick<ClientOptions, "timeoutMs" | "retries">> & Pick<ClientOptions, "fetchImpl">;
  private requestId = 0;

  constructor(chain: Chain = "ethereum", options: ClientOptions = {}) {
    this.chain = chain;
    this.config = CHAINS[chain];
    if (!this.config) throw new Error(`Unsupported chain: ${chain}`);
    this.endpoints = options.endpoints?.[chain]?.length ? options.endpoints[chain]! : [this.config.endpoint, ...this.config.fallbacks];
    this.options = { timeoutMs: options.timeoutMs ?? 10_000, retries: options.retries ?? 2, fetchImpl: options.fetchImpl };
  }

  withChain(chain: Chain): PocketRpcClient { return new PocketRpcClient(chain, { ...this.options, endpoints: { [chain]: undefined } }); }

  async request<T>(method: string, params: unknown[] = [], options: RequestOptions = {}): Promise<T> {
    const attempts: { endpoint: string; error: string }[] = [];
    const retries = options.retries ?? this.options.retries;
    for (const endpoint of this.endpoints) {
      for (let attempt = 0; attempt <= retries; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? this.options.timeoutMs);
        const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
        try {
          const response = await (this.options.fetchImpl ?? fetch)(endpoint, {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: ++this.requestId, method, params }), signal,
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload = await response.json() as RpcResponse<T>;
          if (payload.error) throw new RpcErrorResponse(payload.error, method);
          if (!("result" in payload)) throw new Error("JSON-RPC response omitted result");
          return payload.result as T;
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          attempts.push({ endpoint, error: message });
          if (error instanceof RpcErrorResponse) throw error;
          if (attempt < retries) await new Promise(resolve => setTimeout(resolve, 100 * 2 ** attempt));
        } finally { clearTimeout(timeout); }
      }
    }
    throw new RpcUnavailableError(attempts);
  }

  chainId(): Promise<string> { return this.request<string>("eth_chainId"); }
  blockNumber(): Promise<string> { return this.request<string>("eth_blockNumber"); }
  getBlockByNumber(block: string | bigint | "latest" = "latest", full = false): Promise<Block | null> { return this.request<Block | null>("eth_getBlockByNumber", [typeof block === "bigint" || typeof block === "number" ? hexQuantity(block) : block, full]); }
  getBalance(address: string, block: string = "latest"): Promise<string> { assertAddress(address); return this.request<string>("eth_getBalance", [address, block]); }
  getTransaction(hash: string): Promise<Record<string, unknown> | null> { return this.request("eth_getTransactionByHash", [hash]); }
  getReceipt(hash: string): Promise<Record<string, unknown> | null> { return this.request("eth_getTransactionReceipt", [hash]); }
  getLogs(filter: LogFilter): Promise<Record<string, unknown>[]> { return this.request("eth_getLogs", [filter]); }
  estimateGas(tx: Record<string, unknown>): Promise<string> { return this.request("eth_estimateGas", [tx]); }

  async erc20(address: string) {
    assertAddress(address);
    const call = (data: string, block = "latest") => this.request<string>("eth_call", [{ to: address, data }, block]);
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      call("0x06fdde03").then(decodeString), call("0x95d89b41").then(decodeString), call("0x313ce567").then(decodeUint256), call("0x18160ddd").then(decodeUint256),
    ]);
    return { name, symbol, decimals: Number(decimals), totalSupply,
      balanceOf: (owner: string, block = "latest") => { assertAddress(owner); return call(`0x70a08231${encodeAddress(owner)}`, block).then(decodeUint256); },
      allowance: (owner: string, spender: string, block = "latest") => { assertAddress(owner); assertAddress(spender); return call(`0xdd62ed3e${encodeAddress(owner)}${encodeAddress(spender)}`, block).then(decodeUint256); },
    };
  }

  async readContract<T = string>(to: string, data: string, block = "latest"): Promise<T> { assertAddress(to); return this.request<T>("eth_call", [{ to, data }, block]); }
}

	export function transferTopic(): string { return "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"; }
export function topicAddress(address: string): string { return `0x${encodeAddress(address)}`; }
export { decodeAddress, decodeUint256, hexQuantity };
