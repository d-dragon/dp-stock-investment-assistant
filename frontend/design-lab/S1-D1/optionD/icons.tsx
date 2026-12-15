import type { ReactNode } from 'react'

/**
 * One icon family for Option D. 24px grid, 1.5px stroke, drawn at 14 or 16.
 * Decorative: the parent button carries the accessible name.
 */
export function Icon({ size = 16, children }: { size?: 14 | 16; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function LayersIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M12 3.5 4 8l8 4.5L20 8 12 3.5z" />
      <path d="M4 12.5 12 17l8-4.5" />
      <path d="M4 16.5 12 21l8-4.5" />
    </Icon>
  )
}

export function SidebarIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M9 4v16" />
    </Icon>
  )
}

export function PanelIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M15 4v16" />
    </Icon>
  )
}

export function SearchIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16.5 20 20.5" />
    </Icon>
  )
}

export function BellIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M6 16V10a6 6 0 0 1 12 0v6l1.5 2.5h-15L6 16z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </Icon>
  )
}

export function CandleIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M7 3.5v17M12 3v18M17 5v14" />
      <path d="M5 8h4v6H5zM10 6.5h4v8h-4zM15 9h4v5h-4z" />
    </Icon>
  )
}

export function SparkleIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M12 3.5 13.6 9.2 19.5 12 13.6 14.8 12 20.5 10.4 14.8 4.5 12 10.4 9.2 12 3.5z" />
    </Icon>
  )
}

export function ChatIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" />
    </Icon>
  )
}

export function SendIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M4 12 20 4.5 14 20l-2-7.5L4 12z" />
    </Icon>
  )
}

export function CheckIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M5 12.5 10 17.5 19 7.5" />
    </Icon>
  )
}

export function CloseIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M6 6 18 18M18 6 6 18" />
    </Icon>
  )
}

export function ExpandIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M9 4.5H4.5V9M15 4.5h4.5V9M19.5 15v4.5H15M4.5 15v4.5H9" />
    </Icon>
  )
}

export function CompressIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
    </Icon>
  )
}

export function ChevronDownIcon({ size = 16 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M6 9.5 12 15.5 18 9.5" />
    </Icon>
  )
}

export function PriceIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M4 17 9 11l4 3 7-8" />
      <path d="M4 20h16" />
    </Icon>
  )
}

export function NewsIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </Icon>
  )
}

export function SlidersIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="8" cy="7" r="2" fill="var(--surface-card)" />
      <circle cx="15" cy="12" r="2" fill="var(--surface-card)" />
      <circle cx="11" cy="17" r="2" fill="var(--surface-card)" />
    </Icon>
  )
}

export function DocIcon({ size = 14 }: { size?: 14 | 16 }) {
  return (
    <Icon size={size}>
      <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" />
      <path d="M14 3.5V8h4.5M8 12.5h8M8 16.5h5" />
    </Icon>
  )
}
