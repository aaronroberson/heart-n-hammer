import type { SVGProps } from "react"
import type { IconName } from "@/data/services"

export type UiIconName =
  | "arrow-right"
  | "arrow-up-right"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "plus"
  | "minus"
  | "upload"
  | "calendar"
  | "mail"
  | "phone"
  | "menu"
  | "drag"
  | "expand"
  | "search"
  | "info"
  | "quote"
  | "lock"
  | "sparkles"
  | "map"
  | "message"
  | "alert"
  | "spinner"
  | "heartHammer"

type AllIconName = IconName | UiIconName

const STROKE_NODES: Partial<Record<AllIconName, React.ReactNode>> = {
  gutter: (
    <>
      <path d="M3 10.5 12 4l9 6.5" />
      <path d="M5 12.5h14v2.6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
      <path d="M12 17.1v2.4M8.5 17.1v1.4M15.5 17.1v1.4" />
    </>
  ),
  moss: (
    <>
      <path d="M3.5 20h17" />
      <path d="M6.5 20c-.9-2.7-.2-5.2 1.6-6.6.7 1.6.5 3 .1 4.1" />
      <path d="M11 20c-.3-3.5.9-6.4 3.6-7.7.7 2 .1 4-1 5.4" />
      <path d="M16 20c.5-1.9 1.6-3.3 3.4-3.8.2 1.4-.4 2.7-1.4 3.8" />
      <circle cx="8.3" cy="7.5" r="1.4" />
      <circle cx="13.4" cy="5.2" r="1.1" />
    </>
  ),
  draft: (
    <>
      <rect x="3.5" y="4" width="9.5" height="16" rx="1.2" />
      <path d="M6.3 8.2h4M6.3 12h4M6.3 15.8h4" />
      <path d="M16 8.2h4.5M16 12h5.5M16 15.8h3.5" />
    </>
  ),
  leak: (
    <>
      <path d="M12 3c3.4 4.1 6 7.3 6 10.9a6 6 0 0 1-12 0C6 10.3 8.6 7.1 12 3z" />
      <path d="M9.4 14.2a2.6 2.6 0 0 0 2.6 2.6" />
    </>
  ),
  rot: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="1.4" />
      <path d="M8 7l1.8 3.6L8.2 13l1.2 4" />
      <path d="M14.4 7l-1 2.8 1.9 2.8-.9 4.4" />
    </>
  ),
  drywall: (
    <>
      <rect x="3" y="3.5" width="18" height="17" rx="2" />
      <rect x="9" y="9.5" width="6" height="5" rx="1" strokeDasharray="2 2" />
      <path d="M4 20l3-3.5" />
    </>
  ),
  paint: (
    <>
      <rect x="3.5" y="4" width="12" height="5" rx="1.5" />
      <path d="M15.5 6.5H19a1.5 1.5 0 0 1 1.5 1.5v2a1.5 1.5 0 0 1-1.5 1.5h-7V14" />
      <rect x="10" y="14" width="4" height="6" rx="1" />
    </>
  ),
  faucet: (
    <>
      <path d="M4 12h9.5a4 4 0 0 0 4-4V7" />
      <path d="M14 7h7" />
      <path d="M17.5 7v2" />
      <path d="M8 12v3.5a4 4 0 0 0 4 4" />
      <path d="M7.5 19.5h4.5" />
    </>
  ),
  door: (
    <>
      <path d="M6 21V3.8h12V21" />
      <path d="M3 21h18" />
      <circle cx="14.6" cy="12" r="1" />
    </>
  ),
  caulk: (
    <>
      <path d="M4 9.4 12 5.4v13.2L4 14.6z" />
      <path d="M12 8h5l3 2v4l-3 2h-5" />
      <path d="M20 11v2" />
    </>
  ),
  tv: (
    <>
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path d="M8 20.5h8M12 16.5v4" />
    </>
  ),
  assembly: (
    <>
      <path d="M12 3.5 19 7.6v8.8l-7 4.1-7-4.1V7.6z" />
      <path d="M12 12l7-4.4M12 12v8.5M12 12 5 7.6" />
      <path d="M12 12V5.5" strokeDasharray="1.5 2.5" />
    </>
  ),
  shelf: (
    <>
      <path d="M4 4.5v15M20 4.5v15" />
      <path d="M4 10h16M4 15.5h16" />
      <rect x="6.5" y="6" width="3" height="4" rx=".5" />
      <rect x="13" y="11.5" width="4" height="4" rx="5" />
    </>
  ),
  light: (
    <>
      <path d="M12 3v3.5" />
      <path d="M7.5 11a4.5 4.5 0 1 1 9 0c0 2-1.6 2.9-1.6 4.6h-5.8C9.1 13.9 7.5 13 7.5 11z" />
      <path d="M9.6 19h4.8" />
    </>
  ),
  smart: (
    <>
      <path d="M4 8.8a12 12 0 0 1 16 0" />
      <path d="M7 12.4a8 8 0 0 1 10 0" />
      <path d="M10 16a3.6 3.6 0 0 1 4 0" />
      <circle cx="12" cy="19.3" r=".9" fill="currentColor" stroke="none" />
    </>
  ),
  trim: (
    <>
      <path d="M3 16.5h18V21H3z" />
      <path d="M3 16.5c2.5 0 2.5-2.2 5-2.2s2.5 2.2 5 2.2 2.5-2.2 5-2.2" />
      <path d="M3 10.5h18" />
    </>
  ),
  deck: (
    <>
      <path d="M3 8h18M3 12h18M3 16h18" />
      <path d="M5.5 5v16M18.5 5v16" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v6c0 4.5-3.2 7.9-8 9.5C7.2 19.9 4 16.5 4 12V6z" />
      <path d="m8.4 11.8 2.5 2.6 4.7-5.1" />
    </>
  ),
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  hammer: (
    <>
      <path d="m13.5 6.2 4.3 4.3-2.2 2.2-4.3-4.3z" />
      <path d="m13.4 10.5-8 8a2.1 2.1 0 0 0 3 3l8-8" />
      <path d="m16.6 4.2 3.2 3.2" />
    </>
  ),
  /* Combined heart-hammer mark: heart silhouette integrated with hammer claw */
  heartHammer: <path d="M12 14c1.5 0 3-1.3 3-3v-2c0-1.5-1.3-3-3-3s-3 1.3-3 3v2c0 1.5 1.3 3 3 3m0 2c-2.2 0-4-1.8-4-4h2c0 1.5 1.3 3 3 3s3-1.5 3-3h-2c0 2.2 1.8 4 4 4s4-1.8 4-4h-2c0 1.5 1.3 3 3 3s3-1.5 3-3h-3a4 4 0 0 1-4 4Z" />,
  spark: (
    <>
      <path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9z" />
      <path d="M18.5 16.5v3M17 18h3" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  star: <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 17l-5.3 2.7 1.1-5.8-4.3-4.1 5.9-.8z" />,
  "arrow-right": (
    <>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 17 17 7" />
      <path d="M8.5 7H17v8.5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14.5 6-6 6 6 6" />,
  "chevron-right": <path d="m9.5 6 6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  upload: (
    <>
      <path d="M12 16V4M7.5 8.5 12 4l4.5 4.5" />
      <path d="M4 15.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7.5 8.5 6 8.5-6" />
    </>
  ),
  phone: <path d="M6.6 3.8 9 4.2l1 4-2 1.5a12.2 12.2 0 0 0 5.8 5.8l1.5-2 4 1 .4 2.4c.1 1.2-.8 2.3-2 2.4C10.2 20.2 3.8 13.8 4.2 6.4c.1-1.2 1.2-2.1 2.4-2z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  drag: (
    <>
      <path d="M8 12H4m0 0 3-3m-3 3 3 3M16 12h4m0 0-3-3m3 3-3 3" />
    </>
  ),
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none" />
    </>
  ),
  quote: <path d="M9.5 6C6.6 7.4 5 10 5 13.2c0 2.4 1.3 4 3.3 4 1.8 0 3.2-1.3 3.2-3.1 0-1.7-1.2-3-2.8-3-.3 0-.6 0-.8.1.4-1.5 1.5-2.7 3-3.5zm9 0c-2.9 1.4-4.5 4-4.5 7.2 0 2.4 1.3 4 3.3 4 1.8 0 3.2-1.3 3.2-3.1 0-1.7-1.2-3-2.8-3-.3 0-.6 0-.8.1.4-1.5 1.5-2.7 3-3.5z" />,
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 4l1.6 4.4L17 10l-4.4 1.6L11 16l-1.6-4.4L5 10l4.4-1.6z" />
      <path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
    </>
  ),
  map: (
    <>
      <path d="m3.5 6.5 5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" />
      <path d="M9 4.5v13M15 6.5v13" />
    </>
  ),
  message: (
    <>
      <path d="M4 5.5h16v11H9l-5 4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 21 20H3z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none" />
    </>
  ),
  spinner: <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" />,
}

const FILLED: Partial<Record<AllIconName, boolean>> = {
  star: true,
  heart: true,
  quote: true,
  spark: true,
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: AllIconName
  size?: number
}

export function Icon({ name, size = 24, strokeWidth = 1.6, ...props }: IconProps) {
  const node = STROKE_NODES[name]
  if (!node) return null
  const filled = FILLED[name]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {node}
    </svg>
  )
}
