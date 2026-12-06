import Link from "next/link";
import { redirect } from "next/navigation";
import { Footer, Header } from "@/components/Chrome";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { fmtUsd } from "@/lib/format";
import { resolveQuery, type TokenCandidate } from "@/lib/report";
import { normaliseQuery, shortAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";
export const metadata = { title: "Check a token", robots: { index: false } };

export default async function CheckPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = normaliseQuery(raw ?? "");
  if (!q) redirect("/");

  let candidates: TokenCandidate[] = [];
  let failed: "no_key" | "error" | null = null;
  try {
    candidates = await resolveQuery(q);
  } catch (err) {
    failed = err instanceof MissingApiKeyError ? "no_key" : "error";
  }

  // An address, or a ticker with exactly one match: go straight to the report.
  if (!failed && candidates.length === 1) redirect(`/t/${candidates[0].address}`);

  return (
    <>
      <Header />
      <main className="container page stack" style={{ maxWidth: 760 }}>
        {failed ? (
          <div className="notice warn" role="alert">
            {failed === "no_key" ? "The data connection is not set up yet (missing API key)." : "Search is not available right now. Please try again."}
          </div>
        ) : candidates.length === 0 ? (
          <div className="notice" role="status">
            No Solana token found for &ldquo;{q}&rdquo;. Try pasting the token address instead.
          </div>
        ) : (
          <>
            <div>
              <h1 className="display" style={{ fontSize: 28, margin: "0 0 6px" }}>
                Which ${q.toUpperCase()}?
              </h1>
              <p className="notice warn" style={{ margin: 0 }}>
                Many tokens can use the same ticker. Copycats are common. Compare the address with the one the project shares.
              </p>
            </div>
            <ul className="list panel" style={{ padding: "4px 16px" }}>
              {candidates.map((c) => (
                <li key={c.address}>
                  <Link className="item" href={`/t/${c.address}`} prefetch={false}>
                    {c.imageUrl ? <img className="token-img" src={c.imageUrl} alt="" width={36} height={36} style={{ width: 36, height: 36 }} /> : null}
                    <div className="item-main">
                      <div className="item-title">
                        ${c.symbol} · {c.name}
                      </div>
                      <div className="item-sub">{shortAddress(c.address)}</div>
                    </div>
                    <div className="num small">
                      {fmtUsd(c.liquidityUsd)}
                      <div className="item-sub">liquidity</div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
