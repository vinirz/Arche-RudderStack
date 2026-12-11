export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="wordmark-mark"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3 4 21M12 3l8 18M7.5 15h9" />
    </svg>
  )
}
