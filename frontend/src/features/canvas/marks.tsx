type MarkName =
  | 'verified'
  | 'ai'
  | 'hide'
  | 'status'
  | 'bell'
  | 'search'
  | 'tools'
  | 'context'
  | 'send'
  | 'chevron'
  | 'expand'
  | 'compress'
  | 'prices'
  | 'news'
  | 'technicals'
  | 'financials'

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Inline marks for the dock. Lucide stays out until D7. */
export function Mark({ name, size = 12 }: { name: MarkName; size?: 12 | 14 | 16 }) {
  const shared = {
    width: size,
    height: size,
    'aria-hidden': true,
    focusable: false,
  } as const
  if (name === 'verified') {
    return (
      <svg {...shared} viewBox="0 0 16 16">
        <path d="M3 8.2 6.2 11.5 13 4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  if (name === 'ai') {
    return (
      <svg {...shared} viewBox="0 0 16 16">
        <path d="M8 1.5 9.2 6.8 14.5 8 9.2 9.2 8 14.5 6.8 9.2 1.5 8 6.8 6.8Z" fill="currentColor" />
      </svg>
    )
  }
  if (name === 'hide') {
    return (
      <svg {...shared} viewBox="0 0 16 16">
        <rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6 3v10" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (name === 'status') {
    return (
      <svg {...shared} viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 5.2v3.4" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="8" cy="11" r="0.7" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg {...shared} viewBox="0 0 24 24" {...STROKE}>
      {paths(name)}
    </svg>
  )
}

function paths(name: Exclude<MarkName, 'verified' | 'ai' | 'hide' | 'status'>) {
  if (name === 'bell') {
    return (
      <>
        <path d="M6 16V10a6 6 0 0 1 12 0v6l1.5 2.5h-15L6 16z" />
        <path d="M10 19.5a2 2 0 0 0 4 0" />
      </>
    )
  }
  if (name === 'search') {
    return (
      <>
        <circle cx="11" cy="11" r="6" />
        <path d="M16 16.5 20 20.5" />
      </>
    )
  }
  if (name === 'tools' || name === 'technicals') {
    return (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        <circle cx="8" cy="7" r="2" fill="var(--surface-bg)" />
        <circle cx="15" cy="12" r="2" fill="var(--surface-bg)" />
        <circle cx="11" cy="17" r="2" fill="var(--surface-bg)" />
      </>
    )
  }
  if (name === 'context') {
    return <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" />
  }
  if (name === 'send') {
    return <path d="M4 12 20 4.5 14 20l-2-7.5L4 12z" />
  }
  if (name === 'chevron') {
    return <path d="M6 9.5 12 15.5 18 9.5" />
  }
  if (name === 'expand') {
    return <path d="M9 4.5H4.5V9M15 4.5h4.5V9M19.5 15v4.5H15M4.5 15v4.5H9" />
  }
  if (name === 'compress') {
    return <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
  }
  if (name === 'prices') {
    return (
      <>
        <path d="M4 17 9 11l4 3 7-8" />
        <path d="M4 20h16" />
      </>
    )
  }
  if (name === 'news') {
    return (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    )
  }
  return (
    <>
      <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" />
      <path d="M14 3.5V8h4.5M8 12.5h8M8 16.5h5" />
    </>
  )
}
