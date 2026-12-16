import test from "node:test";
import assert from "node:assert/strict";
import { PocketRpcClient, RpcUnavailableError, transferTopic } from "../dist/index.js";

function mockFetch(sequence) {
  let calls = 0;
  const fn = async (_url, init) => {
    calls++;
    const body = JSON.parse(init.body);
    const next = typeof sequence === "function" ? sequence(body, calls) : sequence.shift();
    if (next instanceof Error) throw next;
    return { ok: true, json: async () => ({ jsonrpc: "2.0", id: body.id, result: next }) };
  };
  fn.calls = () => calls;
  return fn;
}

test("reads chain id and block number with JSON-RPC", async () => {
  const fetchImpl = mockFetch(["0x1", "0x10"]);
  const client = new PocketRpcClient("ethereum", { fetchImpl, retries: 0 });
  assert.equal(await client.chainId(), "0x1");
  assert.equal(await client.blockNumber(), "0x10");
  assert.equal(fetchImpl.calls(), 2);
});

test("falls back to the next endpoint after retries are exhausted", async () => {
  let calls = 0;
  const fetchImpl = async (url, init) => {
    calls++;
    if (url.includes("bad")) throw new Error("offline");
    const body = JSON.parse(init.body);
    return { ok: true, json: async () => ({ jsonrpc: "2.0", id: body.id, result: "0x2105" }) };
  };
  const client = new PocketRpcClient("base", { fetchImpl, retries: 1, endpoints: { base: ["https://bad", "https://good"] } });
  assert.equal(await client.chainId(), "0x2105");
  assert.equal(calls, 3);
});

test("throws a typed unavailable error when every endpoint fails", async () => {
  const client = new PocketRpcClient("polygon", { fetchImpl: mockFetch(new Error("down")), retries: 0, endpoints: { polygon: ["https://bad"] } });
  await assert.rejects(client.blockNumber(), error => error instanceof RpcUnavailableError);
});

test("decodes ERC-20 metadata and creates balanceOf calls", async () => {
  const stringWord = (value) => `0x${"20".padStart(64, "0")}${value.length.toString(16).padStart(64, "0")}${Buffer.from(value).toString("hex").padEnd(64, "0")}`;
  const fetchImpl = mockFetch([stringWord("USD Coin"), stringWord("USDC"), "0x12", "0x64"]);
  const token = await new PocketRpcClient("ethereum", { fetchImpl, retries: 0 }).erc20("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48");
  assert.deepEqual({ name: token.name, symbol: token.symbol, decimals: token.decimals, totalSupply: token.totalSupply }, { name: "USD Coin", symbol: "USDC", decimals: 18, totalSupply: 100n });
  assert.equal(transferTopic().length, 66);
});
