/**
 * Known Solana addresses for the money trace: exchange wallets, bridges, DEXes and lending
 * programs. Every entry was checked before it was added:
 * - exchange wallets: the account label on Solscan (checked 13 Dec 2026);
 * - programs: the Solscan label, or for vanity IDs an executable program account on mainnet;
 * - Relay: the program the Hylo attacker used for its 36 bridge transfers (logs say
 *   "DepositNative"), which Bitquery's Hylo investigation identifies as the Relay bridge;
 * - Mayan Swift v2: vanity program ID with "InitOrder" / "GetProtocolFeeRateSwiftV2" logs, also used by that wallet.
 * Add an address only with a source; a wrong label points people at the wrong place.
 */

export type LabelKind = "exchange" | "bridge" | "dex" | "lending" | "protocol" | "mixer" | "scam";

export type Label = { name: string; kind: LabelKind };

/** Exchange wallets: money that arrives here is at the exchange, which knows its customer. */
const EXCHANGES: Record<string, string> = {
  "2ojv9BAiHUrvsm9gxDe7fJSzbNZSJcxZvf8dqmWGHG8S": "Binance",
  "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM": "Binance",
  "3gd3dqgtJ4jWfBfLYTX67DALFetjc5iS72sCgRhCkW2u": "Binance",
  "H8sMJSCQxfKiFTCfDR3DUMLPwcRbM61LGFJ8N4dK3WjS": "Coinbase",
  "2AQdpHJ2JpcEgPiATUXjQxA8QmafFegfQwSLWSprPicm": "Coinbase",
  "GJRs4FwHtemZ5ZE9x3FNvJ8TMwitKTh21yxdRPqn7npE": "Coinbase",
  "AC5RDfQFmDS1deWZos921JfqscXdByf8BKHs5ACWjtW2": "Bybit",
  "5VCwKtCXgCJ6kit5FybXjvriW3xELsFDhYrPSqtJNmcD": "OKX",
  "is6MTRHEgyFLNTfYcuV4QBWLjrZBfmhVNYR6ccgr8KV": "OKX",
  "FWznbcNXWQuHTawe9RxvQ2LdCENssh12dsznf4RiouN5": "Kraken",
  "A77HErqtfN1hLLpvZ9pCtu66FEtM8BveoaKbbMoZ4RiR": "Bitget",
  "u6PJ8DtQuPFnfmwHbGFULQ4u4EgjDiyYKjVEsynXq2w": "Gate",
  "BmFdpraQhkiDQE6SnfG5omcA1VwzqfXrwtNYBwWTymy6": "KuCoin",
  "57vSaRTqN9iXaemgh4AoDsZ63mcaoshfMK8NP3Z5QNbs": "KuCoin",
  "HVh6wHNBAsG3pq1Bj5oCzRjoWKVogEDHwUHkRz3ekFgt": "KuCoin",
  "6FEVkH17P9y8Q9aCkDdPcMDjvj7SVxrTETaYEm8f51Jy": "Crypto.com",
  "88xTWZMeKfiTgbfEmPLdsUCQcZinwUfk25EBQZ21XMAZ": "HTX (Huobi)",
};

/** Programs (and a few program-owned accounts) that tell us what a transaction did. */
const PROGRAMS: Record<string, Label> = {
  // Bridges: money that goes in here leaves Solana.
  "99vQwtBwYtrqqD9YSXbdum3KBdxPAVxYTaQ3cfnJSrN2": { name: "Relay bridge", kind: "bridge" },
  "7uTT8Xi5RWXzy7h9XL244GRgEycDYDhLjr3ZyNdXi8pZ": { name: "Relay bridge", kind: "bridge" },
  worm2ZoG2kUd4vFXhvjh93UUH596ayRfgQ2MgjNMTth: { name: "Wormhole", kind: "bridge" },
  wormDTUJ6AWPNvk59vGQbDvGJmqbDTdgWgAqcLBCgUb: { name: "Wormhole", kind: "bridge" },
  dst5MGcFPoBeREFAA5E3tU5ij8m5uVYwkzkSAbsLbNo: { name: "deBridge", kind: "bridge" },
  CCTPiPYPc6AsJuwueEnWgSgucamXDZwBd53dQ11YiKX3: { name: "Circle CCTP", kind: "bridge" },
  BLZRi6frs4X4DNLw56V4EXai1b6QVESN1BhHBTYM9VcY: { name: "Mayan", kind: "bridge" },
  mayan34VedncxdK2XobtvWFDXQASUTBXhUVzt2kKgny: { name: "Mayan", kind: "bridge" },
  // DEXes and aggregators: a swap, the money changes token but stays with the same owner.
  JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4: { name: "Jupiter", kind: "dex" },
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8": { name: "Raydium", kind: "dex" },
  CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK: { name: "Raydium", kind: "dex" },
  CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C: { name: "Raydium", kind: "dex" },
  whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc: { name: "Orca", kind: "dex" },
  LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo: { name: "Meteora", kind: "dex" },
  Eo7WjKq67rjJQSZxS6z3YkapzY3eMj6Xy8X5EQVn5UaB: { name: "Meteora", kind: "dex" },
  "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P": { name: "Pump.fun", kind: "dex" },
  pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA: { name: "PumpSwap", kind: "dex" },
  // Lending: flash loans come from here.
  KLend2g3cP87fffoy8q1mQqGKjrxjC8boSyAYavgmjD: { name: "Kamino Lend", kind: "lending" },
  MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA: { name: "marginfi", kind: "lending" },
  So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo: { name: "Solend (Save)", kind: "lending" },
  dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH: { name: "Drift", kind: "protocol" },
  // Protocols seen in a traced incident.
  HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn: { name: "Hylo", kind: "protocol" },
};

/** Programs that never tell anything about where money went. */
const PLUMBING = new Set([
  "11111111111111111111111111111111",
  "ComputeBudget111111111111111111111111111111",
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo",
]);

export function labelFor(address: string): Label | null {
  const exchange = EXCHANGES[address];
  if (exchange) return { name: exchange, kind: "exchange" };
  return PROGRAMS[address] ?? null;
}

export function isPlumbing(program: string): boolean {
  return PLUMBING.has(program);
}

/**
 * Known Ethereum addresses (EVM addresses are the same key on every EVM chain, so an exchange
 * hot wallet is only labelled on Ethereum, where it was checked). Source for each: the address
 * label on Etherscan, checked 13 Dec 2026, except RelayRouter, whose verified contract name on
 * Blockscout is "RelayRouter" (it pays out Relay bridge fills on Ethereum). Keys are lowercase.
 */
const EVM: Record<string, Label> = {
  "0x28c6c06298d514db089934071355e5743bf21d60": { name: "Binance", kind: "exchange" },
  "0x21a31ee1afc51d94c2efccaa2092ad1028285549": { name: "Binance", kind: "exchange" },
  "0xdfd5293d8e347dfe59e90efd55b2956a1343963d": { name: "Binance", kind: "exchange" },
  "0xbe0eb53f46cd790cd13851d5eff43d12404d33e8": { name: "Binance", kind: "exchange" },
  "0xf977814e90da44bfa03b6295a0616a897441acec": { name: "Binance", kind: "exchange" },
  "0xa9d1e08c7793af67e9d92fe308d5697fb81d3e43": { name: "Coinbase", kind: "exchange" },
  "0x71660c4005ba85c37ccec55d0c4493e66fe775d3": { name: "Coinbase", kind: "exchange" },
  "0x503828976d22510aad0201ac7ec88293211d23da": { name: "Coinbase", kind: "exchange" },
  "0x267be1c1d684f78cb4f6a176c4911b741e4ffdc0": { name: "Kraken", kind: "exchange" },
  "0x2910543af39aba0cd09dbb2d50200b3e800a63d2": { name: "Kraken", kind: "exchange" },
  "0x6cc5f688a315f3dc28a7781717a9a798a59fda7b": { name: "OKX", kind: "exchange" },
  "0x91d40e4818f4d4c57b4578d9eca6afc92ac8debe": { name: "OKX", kind: "exchange" },
  "0xf89d7b9c864f589bbf53a82105107622b35eaa40": { name: "Bybit", kind: "exchange" },
  "0x77134cbc06cb00b66f4c7e623d5fdbf6777635ec": { name: "Bitfinex", kind: "exchange" },
  "0x0d0707963952f2fba59dd06f2b425ace40b492fe": { name: "Gate", kind: "exchange" },
  "0xd6216fc19db775df9774a6e33526131da7d19a2c": { name: "KuCoin", kind: "exchange" },
  "0xf16e9b0d03470827a95cdfd0cb8a8a3b46969b91": { name: "KuCoin", kind: "exchange" },
  "0x6262998ced04146fa42253a5c0af90ca02dfd2a3": { name: "Crypto.com", kind: "exchange" },
  "0x46340b20830761efd32832a74d7169b29feb9758": { name: "Crypto.com", kind: "exchange" },
  "0xab5c66752a9e8167967685f1450532fb96d5d24f": { name: "HTX (Huobi)", kind: "exchange" },
  "0xd90e2f925da726b50c4ed8d0fb90ad053324f31b": { name: "Tornado Cash", kind: "mixer" },
  "0xa160cdab225685da1d56aa342ad8841c3b53f291": { name: "Tornado Cash", kind: "mixer" },
  "0xf70da97812cb96acdf810712aa562db8dfa3dbef": { name: "Relay solver", kind: "bridge" },
  "0x4cd00e387622c35bddb9b4c962c136462338bc31": { name: "Relay depository", kind: "bridge" },
  "0x0729e2a4716d9f7dd17858d5d504426d228697f7": { name: "Relay router", kind: "bridge" },
  "0xd78d199f8c402e7b5cc2abe278df0412400a3bae": { name: "Mayan", kind: "bridge" },
  "0xd37bbe5744d730a1d98d8dc97c42f0ca46ad7146": { name: "THORChain", kind: "bridge" },
  "0x3ee18b2214aff97000d974cf647e7c347e8fa585": { name: "Wormhole", kind: "bridge" },
  "0x07650010bf0902e14e7a6fc0e8bf2466f918b4a3": { name: "Phishing (fake transfers)", kind: "scam" },
};

/** Exchange hot wallets are only checked on Ethereum; contracts and EOAs of bridges match on any chain. */
export function evmLabelFor(address: string, chain = "ethereum"): Label | null {
  const label = EVM[address.toLowerCase()];
  if (!label) return null;
  if (chain !== "ethereum" && label.kind === "exchange") return null;
  return label;
}

/** Number of labelled addresses, shown on the page so people know the list is small and growing. */
export const LABEL_COUNT = Object.keys(EXCHANGES).length + Object.keys(PROGRAMS).length + Object.keys(EVM).length;
