import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ticker } from "./format";
import type { TokenReport } from "./report";
import { LEVEL_LABEL, type RiskLevel } from "./risk/score";

export type CardFormat = "og" | "square";
const SIZES: Record<CardFormat, { width: number; height: number }> = {
  og: { width: 1200, height: 675 },
  square: { width: 1080, height: 1080 },
};

const LEVEL_COLOR: Record<RiskLevel, string> = { HIGH_RISK: "#FF8A3D", CAUTION: "#FFC531", LOOKS_OK: "#3DDC84" };

let fontCache: Promise<Array<{ name: string; data: Buffer; weight: 400 | 600 | 700; style: "normal" }>> | null = null;
function loadFonts() {
  fontCache ??= Promise.all([
    readFile(join(process.cwd(), "assets/inter-latin-400-normal.woff")),
    readFile(join(process.cwd(), "assets/inter-latin-600-normal.woff")),
    readFile(join(process.cwd(), "assets/space-grotesk-latin-700-normal.woff")),
  ]).then(([i400, i600, sg700]) => [
    { name: "Inter", data: i400, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: i600, weight: 600 as const, style: "normal" as const },
    { name: "Space Grotesk", data: sg700, weight: 700 as const, style: "normal" as const },
  ]);
  return fontCache;
}

function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="30 24 145 160">
      <circle cx="100" cy="116" r="44" fill="none" stroke="#FFC531" strokeWidth="14" />
      <path d="M133 149L164 180" stroke="#FFC531" strokeWidth="18" strokeLinecap="round" />
      <path d="M64 74Q66 34 100 30Q134 34 136 74Z" fill="#FF8A3D" />
      <path d="M65 60Q100 54 135 60L136 71Q100 65 64 71Z" fill="#000000" />
      <path d="M34 80Q100 58 166 80Q100 94 34 80Z" fill="#FF8A3D" />
    </svg>
  );
}

const dateText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function trim(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Share card with the token's score and two key reasons. */
export async function renderTokenCard(r: TokenReport, format: CardFormat) {
  const { width, height } = SIZES[format];
  const color = LEVEL_COLOR[r.risk.level];
  const square = format === "square";
  const keyReasons = r.risk.reasons.filter((x) => x.tone !== "unknown").slice(0, square ? 3 : 2);

  return new ImageResponse(
    (
      <div
        style={{
          width, height, background: "#000000", color: "#E7E9EA", fontFamily: "Inter",
          padding: square ? "72px 72px" : "56px 72px", display: "flex", flexDirection: "column", justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Logo size={44} />
            <div style={{ display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 32 }}>gumshoe</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#8B95A1" }}>{`Checked ${dateText(r.checkedAt)}`}</div>
        </div>

        <div style={{ display: "flex", flexDirection: square ? "column" : "row", alignItems: square ? "flex-start" : "center", gap: square ? 40 : 56 }}>
          <div
            style={{
              width: 240, height: 240, borderRadius: 120, border: `14px solid ${color}`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 88, color, lineHeight: 1 }}>{r.risk.score}</div>
            <div style={{ display: "flex", fontSize: 20, color: "#8B95A1" }}>out of 100</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: square ? 936 : 720 }}>
            <div style={{ display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 64, lineHeight: 1 }}>{trim(ticker(r.symbol), 16)}</div>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color }}>{LEVEL_LABEL[r.risk.level]}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {keyReasons.map((reason) => (
                <div key={reason.factor} style={{ display: "flex", fontSize: 24, lineHeight: 1.35, color: "#C9CED4" }}>
                  {trim(reason.text, 90)}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#8B95A1" }}>
          <div style={{ display: "flex" }}>Check any Solana token in 5 seconds</div>
          <div style={{ display: "flex" }}>Not financial advice</div>
        </div>
      </div>
    ),
    { width, height, fonts: await loadFonts() },
  );
}

/** Generic cover image for the Blink before a token is entered. */
export async function renderCoverCard(format: CardFormat) {
  const { width, height } = SIZES[format];
  return new ImageResponse(
    (
      <div
        style={{
          width, height, background: "#000000", color: "#E7E9EA", fontFamily: "Inter",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: 72,
        }}
      >
        <Logo size={260} />
        <div style={{ display: "flex", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 76, textAlign: "center", lineHeight: 1.05 }}>
          Is this Solana token safe?
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#C9CED4", textAlign: "center" }}>Plain answer in 5 seconds. No charts.</div>
        <div style={{ display: "flex", fontSize: 22, color: "#8B95A1" }}>Not financial advice</div>
      </div>
    ),
    { width, height, fonts: await loadFonts() },
  );
}
