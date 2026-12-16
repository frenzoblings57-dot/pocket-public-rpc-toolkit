# Pocket quest submission: Build or Extend a Pocket Developer Starter Kit

**Quest:** Build or Extend a Pocket Developer Starter Kit  
**Quest ID:** S2-HI-03  
**Season:** Season 2  
**Reward:** 500 XP

## Approval

The project scope was preapproved in the Pocket ambassador Discord before implementation began. The approved use case is a reusable TypeScript integration toolkit for Pocket's existing public RPC on Ethereum, Base, and Polygon.

## Project

**Repository:** [pocket-public-rpc-toolkit](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit)

The toolkit provides one typed client with a chain parameter for switching among Ethereum, Base, and Polygon. It supports standard read operations, ERC-20 reads, Transfer event logs, gas estimates, raw contract reads, retries, timeouts, and ordered endpoint fallback.

## Working evidence screenshots

These screenshots show the reproducible checks being run against the implementation. They are not screenshots of the quest reward page.

![All three live Pocket public RPC tests passing](evidence/live-tests.png)

![Ethereum, Base, and Polygon verifier checks passing with chain IDs, latency, and fresh blocks](evidence/three-chain-verifier.png)

![Mocked unit tests covering retries, fallback, and ERC-20 decoding](evidence/mocked-tests.png)

## How it works

The client sends standard JSON-RPC POST requests to Pocket's public chain-specific endpoints. The caller selects a chain in the constructor, such as `new PocketRpcClient("base")`. Each request uses an abort timeout, retries transport failures, and then tries the next configured endpoint. Read helpers wrap common methods such as `eth_blockNumber`, `eth_getBalance`, `eth_getLogs`, and `eth_call`.

The `pocket-rpc-verify` command calls `eth_chainId` and the latest block endpoint for each chain. It measures latency, checks the returned chain ID, and calculates block age from the block timestamp. The live test confirms that real Pocket endpoints respond with the expected chain IDs for Ethereum, Base, and Polygon.

## Required proof

- **README and setup:** [README.md](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/README.md)
- **Runnable demo:** [src/demo.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/demo.ts)
- **Reusable client:** [src/index.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/index.ts)
- **Verify CLI:** [src/cli.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/cli.ts)
- **Mocked unit tests:** [test/client.test.js](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/test/client.test.js)
- **Opt-in live test:** [test/live.test.js](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/test/live.test.js)
- **Live test result:** [live-test-output.txt](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/live-test-output.txt)
- **Three-chain verification result:** [verify-output.txt](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/verify-output.txt)
- **Working evidence screenshots:** [evidence/](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/tree/main/evidence)
- **Implementation write-up:** [WRITEUP.md](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/WRITEUP.md)

## Reproduction

```bash
npm install
npm test
npm run verify
npm run test:live
```

`npm test` runs deterministic mocked tests. `npm run verify` checks chain IDs, latency, and latest-block freshness for Ethereum, Base, and Polygon. `npm run test:live` performs the opt-in real-network check against Pocket's Ethereum public RPC.

## Acceptance alignment

- The project is reusable and publicly available.
- The functionality is original to this deliverable and is materially more than a single endpoint example.
- The implementation uses Pocket's existing public RPC only.
- No private keys, API keys, or other secrets are included.
- The repository contains setup instructions, a runnable demo, test source, and successful evidence.
