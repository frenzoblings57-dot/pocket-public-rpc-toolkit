import test from "node:test";
import assert from "node:assert/strict";
import { PocketRpcClient } from "../dist/index.js";

test("Pocket Ethereum public RPC is live", { skip: !process.env.LIVE_RPC_TEST }, async () => {
  const client = new PocketRpcClient("ethereum", { timeoutMs: 15_000, retries: 1 });
  assert.equal(Number(BigInt(await client.chainId())), 1);
  assert.match(await client.blockNumber(), /^0x[0-9a-f]+$/i);
});
