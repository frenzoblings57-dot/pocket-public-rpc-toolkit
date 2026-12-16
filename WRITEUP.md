# Pocket public RPC toolkit

## What was built

This repository provides a reusable TypeScript client for Pocket's existing public RPC on Ethereum, Base, and Polygon. A caller changes networks with one constructor parameter. The client supports standard read operations, ERC-20 helpers, event logs, gas estimates, and raw contract reads.

## Reliability behavior

Every request has a timeout and bounded retries. Applications can provide ordered endpoint fallbacks per chain. JSON-RPC application errors are returned directly, while transport failures move through the retry and fallback path.

## Proof

- `README.md` documents installation, API examples, endpoint sources, and fallback behavior.
- `src/demo.ts` exercises blocks, balances, ERC-20 data, logs, gas estimates, and contract reads.
- `test/client.test.js` uses mocked JSON-RPC responses for deterministic unit tests.
- `test/live.test.js` is opt-in and checks real Pocket endpoints for Ethereum, Base, and Polygon.
- `.github/ci-template.yml` contains the Node 20 and Node 22 GitHub Actions job.

## Run it

```bash
npm install
npm test
npm run verify
npm run test:live
```

The live test is separate so ordinary CI does not depend on public endpoint availability. The captured run passed all three chains.

## Source

Pocket's public endpoint documentation lists the default URLs used here:

- `https://eth.api.pocket.network`
- `https://base.api.pocket.network`
- `https://poly.api.pocket.network`
