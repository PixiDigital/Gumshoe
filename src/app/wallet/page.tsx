import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Footer, Header } from "@/components/Chrome";
import { IconSearch } from "@/components/Icons";
import { MyWalletButton } from "@/components/wallet/MyWalletButton";
import { WALLET_SCAN_COST } from "@/lib/pricing";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Wallet scan", description: "See every token a Solana wallet holds, what it is worth and how risky its biggest positions are." };

export default async function WalletIndex({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  const { w } = await searchParams;
  const value = (w ?? "").trim();
  if (value && isSolanaAddress(value)) redirect(`/wallet/${value}`);

  return (
    <>
      <Header />
      <main className="container page stack" style={{ maxWidth: 860 }}>
        <div className="stack" style={{ gap: 10 }}>
          <p className="label">Wallet scan</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(30px, 5vw, 48px)" }}>
            Look inside <span className="grad">any wallet.</span>
          </h1>
          <p className="muted" style={{ maxWidth: 640 }}>
            Every token a wallet holds, what it is worth right now, a risk score for the biggest positions and an NFT check. Check a token creator, a caller
            or a team wallet before you trust them. Part of the paid plan: your own wallet is included, other wallets cost {WALLET_SCAN_COST} credits.
          </p>
        </div>
        <form className="search search-lg" action="/wallet" method="get" role="search">
          <label htmlFor="w" className="sr-only">
            Solana wallet address
          </label>
          <div className="search-field">
            <IconSearch size={20} />
            <input id="w" name="w" defaultValue={value} placeholder="Paste a Solana wallet address" autoComplete="off" spellCheck={false} maxLength={64} required />
          </div>
          <button type="submit" className="btn btn-primary">
            Scan
          </button>
        </form>
        {value ? (
          <p className="notice warn" role="alert">
            That does not look like a Solana wallet address.
          </p>
        ) : null}
        <MyWalletButton />
      </main>
      <Footer />
    </>
  );
}
