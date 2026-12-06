/**
 * The Gumshoe logo sized to sit on a word: the hat rests on top of the letters,
 * the magnifying glass glows softly behind them.
 */
export function HatLogo() {
  return (
    <svg className="hat-logo" viewBox="30 24 145 160" aria-hidden="true" focusable="false">
      <g className="hat-lens">
        <circle cx="100" cy="116" r="44" fill="none" stroke="#FFC531" strokeWidth="12" />
        <path d="M133 149L164 180" stroke="#FFC531" strokeWidth="16" strokeLinecap="round" />
      </g>
      <g className="hat-hat">
        <path d="M64 74Q66 34 100 30Q134 34 136 74Z" fill="#FF8A3D" />
        <path d="M92 32Q100 44 108 32" fill="none" stroke="#C2601A" strokeWidth="4" strokeLinecap="round" />
        <path d="M65 60Q100 54 135 60L136 71Q100 65 64 71Z" fill="#000000" />
        <path d="M34 80Q100 58 166 80Q100 94 34 80Z" fill="#FF8A3D" />
      </g>
    </svg>
  );
}
