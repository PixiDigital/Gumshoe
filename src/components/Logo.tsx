export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="30 24 145 160" aria-hidden="true" focusable="false">
      <circle cx="100" cy="116" r="44" fill="none" stroke="#FFC531" strokeWidth="14" />
      <path d="M133 149L164 180" stroke="#FFC531" strokeWidth="18" strokeLinecap="round" />
      <path d="M64 74Q66 34 100 30Q134 34 136 74Z" fill="#FF8A3D" />
      <path d="M65 60Q100 54 135 60L136 71Q100 65 64 71Z" fill="#000000" />
      <path d="M34 80Q100 58 166 80Q100 94 34 80Z" fill="#FF8A3D" />
    </svg>
  );
}
