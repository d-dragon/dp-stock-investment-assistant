import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { symbol } from '../shared'
import { issuerName } from './copy.vi'
import { BellIcon, SearchIcon } from './icons'
import { stageName, type StageId } from './model'
import { t } from './strings.en'

export type StudioTab = 'workspace' | 'market'

export function Z2Bar({
  tab,
  stage,
  trackB,
  workspaceTabId,
  marketTabId,
  workspacePanelId,
  marketPanelId,
  onTab,
  symbolPicker,
}: {
  tab: StudioTab
  stage: StageId
  trackB: boolean
  workspaceTabId: string
  marketTabId: string
  workspacePanelId: string
  marketPanelId: string
  onTab: (next: StudioTab) => void
  symbolPicker?: ReactNode
}) {
  const searchId = useId()
  const workspaceRef = useRef<HTMLButtonElement>(null)
  const marketRef = useRef<HTMLButtonElement>(null)

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const order: StudioTab[] = ['workspace', 'market']
    const index = tab === 'workspace' ? 0 : 1
    let next = index
    if (event.key === 'ArrowRight') next = Math.min(order.length - 1, index + 1)
    else if (event.key === 'ArrowLeft') next = Math.max(0, index - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = order.length - 1
    else return
    event.preventDefault()
    const id = order[next] ?? 'workspace'
    onTab(id)
    const node = id === 'workspace' ? workspaceRef.current : marketRef.current
    node?.focus()
  }

  const trackLetter = trackB ? t('trackBLetter') : t('trackALetter')
  const trackTitle = trackB ? t('trackBName') : t('trackAName')

  return (
    <section aria-label={t('topBarLabel')} className="od-z2">
      <span className="od-brand">
        <span className="od-logo">{t('brandMark')}</span>
        <span className="od-brand-name">{t('brandName')}</span>
      </span>
      <span className="od-meta">
        <span className="od-meta-k">{t('symbolLabel')}</span>
        <span className="od-meta-sep" aria-hidden="true">
          |
        </span>
        {symbolPicker ?? (
          <span className="od-meta-v">
            <span className="od-num">{symbol}</span>
            {' · '}
            {issuerName}
          </span>
        )}
      </span>
      <span className="od-meta od-meta-on">
        <span className="od-meta-k">{t('trackLabel')}</span>
        <span className="od-meta-sep" aria-hidden="true">
          |
        </span>
        <span className="od-track-mark" aria-hidden="true" />
        <span className="od-num od-meta-v">{trackLetter}</span>
        <span className="od-meta-v">· {trackTitle}</span>
      </span>
      <span className="od-meta">
        <span className="od-meta-k">{t('stageLabel')}</span>
        <span className="od-meta-sep" aria-hidden="true">
          |
        </span>
        <span className="od-meta-v">{stageName(stage)}</span>
      </span>
      <div role="tablist" aria-label={t('tablistLabel')} aria-orientation="horizontal" onKeyDown={onTabKeyDown}>
        <button
          ref={workspaceRef}
          type="button"
          role="tab"
          id={workspaceTabId}
          aria-selected={tab === 'workspace'}
          aria-controls={workspacePanelId}
          tabIndex={tab === 'workspace' ? 0 : -1}
          onClick={() => onTab('workspace')}
        >
          {t('tabWorkspace')}
        </button>
        <button
          ref={marketRef}
          type="button"
          role="tab"
          id={marketTabId}
          aria-selected={tab === 'market'}
          aria-controls={marketPanelId}
          tabIndex={tab === 'market' ? 0 : -1}
          onClick={() => onTab('market')}
        >
          {t('tabMarket')}
        </button>
      </div>
      <div className="od-z2-right">
        <div className="od-search">
          <label htmlFor={searchId} className="od-sr">
            {t('searchLabel')}
          </label>
          <span className="od-search-icon">
            <SearchIcon />
          </span>
          <input id={searchId} type="search" placeholder={t('searchPlaceholder')} autoComplete="off" />
          <span className="od-kbd" aria-hidden="true">
            {t('searchKbd')}
          </span>
        </div>
        <button type="button" className="od-icon-btn" aria-label={t('notifications')} title={t('notifications')}>
          <BellIcon />
        </button>
        <span className="od-avatar">{t('avatarInitials')}</span>
      </div>
    </section>
  )
}
