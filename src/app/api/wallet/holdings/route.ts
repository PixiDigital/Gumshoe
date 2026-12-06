import { currentWallet } from "@/lib/auth/session";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { RpcError } from "@/lib/solana/rpc";
import { buildWalletScan } from "@/lib/wallet";

export const dynamic = "force-dynamic";

/** GET -> priced holdings of the signed-in wallet only (used to import into the portfolio). */
export async function GET(req: Request) {
  if (!(await allowShared(`holdings:${clientKey(req)}`, 6))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet first." }, { status: 401 });
  try {
    const scan = await buildWalletScan(wallet);
    const tokens = scan.rows
      .filter((r) => r.priceUsd !== null)
      .map((r) => ({ address: r.mint, symbol: r.symbol, name: r.name, image: r.image, amount: r.amount, priceUsd: r.priceUsd }));
    return Response.json({ wallet, tokens }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof RpcError) return Response.json({ error: err.message }, { status: 502 });
    if (err instanceof MissingApiKeyError) return Response.json({ error: "Server is missing its data key." }, { status: 503 });
    return Response.json({ error: "Could not read your wallet right now." }, { status: 502 });
  }
}
