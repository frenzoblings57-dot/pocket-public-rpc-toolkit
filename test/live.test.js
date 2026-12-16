import test from "node:test";
import assert from "node:assert/strict";
import { CHAINS, PocketRpcClient } from "../dist/index.js";

for (const [chain, config] of Object.entries(CHAINS)) {
  test(`Pocket ${chain} public RPC is live`, { skip: !process.env.LIVE_RPC_TEST }, async () => {
    const client = new PocketRpcClient(chain, { timeoutMs: 15_000, retries: 1 });
    assert.equal(Number(BigInt(await client.chainId())), config.chainId);
    assert.match(await client.blockNumber(), /^0x[0-9a-f]+$/i);
  });
}
