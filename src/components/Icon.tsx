/** Rounded icon set (24px grid, 2.5px strokes for a chunky feel). Add icons here as screens need them. */
const paths = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  speaker: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
    </>
  ),
  flame: (
    <path
      d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 01-11 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z"
      fill="currentColor"
      stroke="none"
    />
  ),
  star: (
    <path
      d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.5l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"
      fill="currentColor"
      strokeLinejoin="round"
    />
  ),
  camera: (
    <>
      <path d="M4 8.5a2 2 0 012-2h2l1.5-2h5l1.5 2h2a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" />
    </>
  ),
  back: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  refresh: <path d="M19 12a7 7 0 11-2.05-4.95M19 4.5V8h-3.5" />,
  trash: <path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5" />,
  edit: <path d="M5 19l1-4L15.5 5.5a2.1 2.1 0 013 3L9 18l-4 1zM13.5 7.5l3 3" />,
  flag: <path d="M6 20V4.5M6 5h11l-2.5 4L17 13H6" />,
  up: <path d="M6 14.5L12 8.5l6 6" />,
  down: <path d="M6 9.5l6 6 6-6" />,
  page: <path d="M7 3.5h7l4 4V20a.5.5 0 01-.5.5h-10.5a.5.5 0 01-.5-.5V4a.5.5 0 01.5-.5zM14 3.5V8h4M9 12h6M9 15.5h6" />,
  sparkles: (
    <path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6zM18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" strokeLinejoin="round" />
  ),
  library: <path d="M5 4.5h4v15H5zM10.5 4.5h4v15h-4zM16 5.5l3.5-.8 2.2 14.3-3.5.6z" />,
  home: <path d="M4 11l8-6.5 8 6.5V19a1.5 1.5 0 01-1.5 1.5h-4v-6h-5v6h-4A1.5 1.5 0 014 19z" />,
  chart: <path d="M5 19.5V11M10 19.5V5.5M15 19.5v-6M20 19.5V9" />,
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.8 3.6-5.5 7-5.5s6.2 1.7 7 5.5" />
    </>
  ),
  snowflake: <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  print: (
    <>
      <path d="M7 9V4h10v5M7 17H5a1 1 0 01-1-1v-5a2 2 0 012-2h12a2 2 0 012 2v5a1 1 0 01-1 1h-2" />
      <path d="M7 14h10v6H7z" />
    </>
  ),
  share: <path d="M12 15V4M8 8l4-4 4 4M5 12v6a2 2 0 002 2h10a2 2 0 002-2v-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2" />
    </>
  ),
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  )
}
