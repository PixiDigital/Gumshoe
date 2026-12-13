/**
 * Known incidents: which wallet did it, written down with a source, so people do not have to
 * guess the attacker's address. Add a case only with a public source. "Suspect" means the
 * address the protocol or an on-chain investigation named, not a person.
 */

export interface Incident {
  id: string;
  name: string;
  date: string;
  /** Unix time of the first exploit transaction, used to scan around it. */
  at: number;
  summary: string;
  protocol: { name: string; program: string };
  attacker: string;
  exploitTx: string;
  otherChains: { chain: string; address: string; note: string }[];
  sources: { name: string; url: string | null }[];
}

export const INCIDENTS: Incident[] = [
  {
    id: "hylo-2026-12",
    name: "Hylo exploit",
    date: "11 Dec 2026",
    at: 1797027379,
    summary:
      "Flash loans from Kamino and Solend were used against Hylo's exchange program. About 108,000 SOL left Solana through the Relay and Mayan bridges and arrived on Ethereum as about 4,169 ETH.",
    protocol: { name: "Hylo", program: "HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn" },
    attacker: "7FLVBYpdyw8oXjzRSjAGKwfzumE5GjY6y9WM5xqMFoXE",
    exploitTx: "51S34kQyDsbYHUWDb3TTdxoNoymUVQRPPtHr8hSTFFR8bMqiybCJ7XXHbfrCRheqpUZcUNEEpHUzt5AMonzdzZZz",
    otherChains: [
      { chain: "ethereum", address: "0x151355702244245a88d00ae2ce6c9d2d1d6b31ae", note: "received the bridged ETH" },
      { chain: "ethereum", address: "0x076e8513e62c7779f0d6a97b59e6ae10d418b4a3", note: "got it next and still holds most of it" },
    ],
    sources: [
      { name: "Hylo on X", url: "https://x.com/hylo_so/status/2131825879240335670" },
      { name: "Bitquery's on-chain investigation", url: null },
    ],
  },
];

export function incidentFor(address: string): { incident: Incident; role: "attacker" | "protocol" | "exploit" | "other_chain" } | null {
  const a = address.toLowerCase();
  for (const incident of INCIDENTS) {
    if (incident.attacker.toLowerCase() === a) return { incident, role: "attacker" };
    if (incident.protocol.program.toLowerCase() === a) return { incident, role: "protocol" };
    if (incident.exploitTx.toLowerCase() === a) return { incident, role: "exploit" };
    if (incident.otherChains.some((o) => o.address.toLowerCase() === a)) return { incident, role: "other_chain" };
  }
  return null;
}
