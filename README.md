# Pocket public RPC toolkit

A small, reusable TypeScript client for Pocket Network's existing public RPC on Ethereum, Base, and Polygon.

It uses standard JSON-RPC over HTTPS. No Pocket account, API key, signer, or private key is required.

## What it includes

- One client with a chain parameter: `ethereum`, `base`, or `polygon`.
- Reads for chain ID, blocks, balances, transactions, receipts, logs, gas estimates, and raw `eth_call` contract reads.
- ERC-20 metadata, `balanceOf`, and `allowance` helpers.
- Timeout, retry, and ordered endpoint fallback.
- A `pocket-rpc-verify` CLI that checks chain ID, latency, and latest-block freshness.
- Mocked unit tests, an opt-in live test, and GitHub Actions CI.

## Install and run

```bash
npm install
npm run build
npm test
npm run verify
```

Run the live connectivity test only when you want an external network check:

```bash
npm run test:live
```

## Client example

```ts
import { PocketRpcClient, transferTopic } from "pocket-public-rpc-toolkit";

const rpc = new PocketRpcClient("base");

const chainId = await rpc.chainId();
const blockNumber = await rpc.blockNumber();
const balance = await rpc.getBalance("0x0000000000000000000000000000000000000000");
const receipt = await rpc.getReceipt("0x...");
const transfers = await rpc.getLogs({
  address: "0x...",
  fromBlock: "0x0",
  toBlock: "latest",
  topics: [transferTopic()],
});

// Switch networks by changing one parameter.
const polygon = new PocketRpcClient("polygon");
```

## ERC-20 example

```ts
const token = await new PocketRpcClient("ethereum").erc20(
  "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
);

console.log(token.name, token.symbol, token.decimals);
console.log(await token.balanceOf("0x..."));
```

## Endpoint fallback

Pocket endpoints are the primary endpoints. Applications can add ordered fallbacks per chain without changing application code:

```ts
const rpc = new PocketRpcClient("ethereum", {
  timeoutMs: 5_000,
  retries: 2,
  endpoints: {
    ethereum: [
      "https://eth.api.pocket.network",
      "https://your-compatible-backup.example",
    ],
  },
});
```

The client retries a failed request on the current endpoint, then moves to the next endpoint. JSON-RPC application errors are surfaced immediately because retrying the same invalid request will not fix it.

## Verify output

```text
ethereum: PASS | chainId=1 expected=1 | latency=...ms | block=... | age=...s | endpoint=https://eth.api.pocket.network
base: PASS | chainId=8453 expected=8453 | latency=...ms | block=... | age=...s | endpoint=https://base.api.pocket.network
polygon: PASS | chainId=137 expected=137 | latency=...ms | block=... | age=...s | endpoint=https://poly.api.pocket.network
```

Verify one chain with `npm run verify -- base`.

## Pocket endpoint sources

The default URLs follow Pocket's public API portal and supported-chain registry:

- Ethereum: `https://eth.api.pocket.network`
- Base: `https://base.api.pocket.network`
- Polygon: `https://poly.api.pocket.network`

Pocket documents the public portal as keyless standard JSON-RPC and lists the chain slugs in its [supported chains documentation](https://docs.pocket.network/developers/supported-chains/). The integration examples are at [docs.pocket.network/developers/integration-examples](https://docs.pocket.network/developers/integration-examples/).

## Scope and safety

This package is read-focused. It does not send transactions and never handles private keys. The public RPC is subject to Pocket's published rate limits and endpoint availability.

## Proof checklist

- Public repository: this project.
- README: setup, API examples, endpoint sources, and fallback behavior.
- Demo: `src/demo.ts` covers the requested read operations.
- Tests: `npm test` runs mocked tests; `npm run test:live` is opt-in and checks Ethereum, Base, and Polygon.
- CI definition: `.github/ci-template.yml` builds and tests on Node 20 and Node 22. Rename it to `.github/workflows/ci.yml` in GitHub to activate Actions.

## License

MIT
