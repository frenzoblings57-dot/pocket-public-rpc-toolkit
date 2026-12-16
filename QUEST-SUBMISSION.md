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

## Required proof

- **README and setup:** [README.md](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/README.md)
- **Runnable demo:** [src/demo.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/demo.ts)
- **Reusable client:** [src/index.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/index.ts)
- **Verify CLI:** [src/cli.ts](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/src/cli.ts)
- **Mocked unit tests:** [test/client.test.js](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/test/client.test.js)
- **Opt-in live test:** [test/live.test.js](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/test/live.test.js)
- **Live test result:** [live-test-output.txt](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/live-test-output.txt)
- **Three-chain verification result:** [verify-output.txt](https://github.com/frenzoblings57-dot/pocket-public-rpc-toolkit/blob/main/verify-output.txt)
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
