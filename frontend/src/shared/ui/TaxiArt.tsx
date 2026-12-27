/** 장식용 그림이라 화면을 읽어 주는 기능에는 숨긴다. 차체는 놓인 곳의 글자색을 따른다. */
export function TaxiArt({ className }: { className?: string | undefined }) {
  return (
    <svg className={className} viewBox="0 0 220 100" aria-hidden="true">
      <ellipse cx="110" cy="88" rx="98" ry="7" fill="#000" opacity=".12" />
      <rect x="92" y="6" width="36" height="14" rx="4" fill="#c9b8ff" />
      <path
        d="M12 62c0-10 6-14 18-16l22-4 18-18c4-4 8-5 14-5h48c7 0 12 2 17 7l16 16 28 5c11 2 15 7 15 16v10c0 5-3 8-8 8H20c-5 0-8-3-8-8z"
        fill="currentColor"
      />
      <path
        d="M66 42l14-13c2-2 4-3 7-3h18v16zM112 26h18c5 0 8 1 11 4l12 12h-41z"
        fill="#c9b8ff"
      />
      <path d="M12 66h196v7c0 5-3 8-8 8H20c-5 0-8-3-8-8z" fill="#000" opacity=".12" />
      <g fill="#1c1d21">
        <circle cx="58" cy="80" r="15" />
        <circle cx="164" cy="80" r="15" />
      </g>
      <g fill="#d5d8de">
        <circle cx="58" cy="80" r="6.5" />
        <circle cx="164" cy="80" r="6.5" />
      </g>
    </svg>
  );
}
