#!/usr/bin/env node
import { CHAINS, Chain, PocketRpcClient } from "./index.js";

const chains = Object.keys(CHAINS) as Chain[];
const requested = process.argv[2] as Chain | undefined;
if (requested && !chains.includes(requested)) {
  console.error(`Unknown chain ${requested}. Choose: ${chains.join(", ")}`);
  process.exit(2);
}

async function verify(chain: Chain) {
  const client = new PocketRpcClient(chain, { timeoutMs: 8_000, retries: 1 });
  const started = performance.now();
  try {
    const [chainIdHex, blockHex] = await Promise.all([client.chainId(), client.blockNumber()]);
    const block = await client.getBlockByNumber(blockHex);
    const latencyMs = Math.round(performance.now() - started);
    const chainId = Number(BigInt(chainIdHex));
    const blockNumber = Number(BigInt(blockHex));
    const blockAgeSeconds = block ? Math.max(0, Math.round(Date.now() / 1000 - Number(BigInt(block.timestamp)))) : Infinity;
    const chainOk = chainId === CHAINS[chain].chainId;
    const fresh = blockAgeSeconds <= 180;
    console.log(`${chain}: ${chainOk && fresh ? "PASS" : "FAIL"} | chainId=${chainId} expected=${CHAINS[chain].chainId} | latency=${latencyMs}ms | block=${blockNumber} | age=${blockAgeSeconds}s | endpoint=${client.config.endpoint}`);
    return chainOk && fresh;
  } catch (error) {
    console.log(`${chain}: FAIL | ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

const results = await Promise.all((requested ? [requested] : chains).map(verify));
process.exit(results.every(Boolean) ? 0 : 1);
