import { PocketRpcClient, topicAddress, transferTopic } from "./index.js";

const client = new PocketRpcClient("ethereum");
const blockNumber = await client.blockNumber();
const latest = await client.getBlockByNumber(blockNumber);
console.log({ chain: client.chain, chainId: await client.chainId(), blockNumber, blockTimestamp: latest?.timestamp });
console.log("Vitalik balance:", await client.getBalance("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"));

const usdc = await client.erc20("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48");
console.log({ token: { name: usdc.name, symbol: usdc.symbol, decimals: usdc.decimals, totalSupply: usdc.totalSupply.toString() } });
console.log("USDC Transfer logs:", (await client.getLogs({ address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", fromBlock: "latest", toBlock: "latest", topics: [transferTopic()] })).length);
console.log("Estimate:", await client.estimateGas({ to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", data: "0x" }));
console.log("Raw contract read:", await client.readContract("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", "0x18160ddd"));
console.log("Base chain endpoint:", new PocketRpcClient("base").config.endpoint);
console.log("Transfer topic for an address:", topicAddress("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"));
