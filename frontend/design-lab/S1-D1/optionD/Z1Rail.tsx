import { useId, type KeyboardEvent, type RefObject } from 'react'
import { CheckIcon, LayersIcon, SidebarIcon } from './icons'
import { STAGES, stageName, type StageId } from './model'
import { t } from './strings.en'

function expandOnKey(event: KeyboardEvent<HTMLElement>, expand: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  expand()
}

export function Z1Rail({
  railRef,
  collapsed,
  labelledBy,
  stage,
  trackB,
  onRestore,
  onHide,
  hideRef,
  onRequestStage,
}: {
  railRef: RefObject<HTMLElement>
  collapsed: boolean
  labelledBy: string
  stage: StageId
  trackB: boolean
  onRestore: () => void
  onHide: () => void
  hideRef: RefObject<HTMLButtonElement>
  onRequestStage: (next: StageId) => void
}) {
  const lifeId = useId()
  const index = STAGES.indexOf(stage)
  const prev = STAGES[index - 1]
  const next = STAGES[index + 1]

  return (
      <aside
        ref={railRef}
        id={labelledBy}
        className={collapsed ? 'od-z1 od-z1-rail od-zone-collapsed' : 'od-z1 od-scrollable'}
        tabIndex={0}
        role={collapsed ? 'button' : undefined}
        aria-expanded={collapsed ? 'false' : undefined}
        aria-label={collapsed ? t('restoreTracks') : t('tracksName')}
        title={collapsed ? t('restoreTracks') : undefined}
        onClick={collapsed ? onRestore : undefined}
        onKeyDown={
          collapsed
            ? (event) => {
                if (event.target === event.currentTarget) expandOnKey(event, onRestore)
              }
            : undefined
        }
      >
        {collapsed ? (
          <span className="od-rail-btn" aria-hidden="true">
            <LayersIcon />
          </span>
        ) : (
          <div className="od-z1-body">
            <div className="od-zone-head">
              <h2 className="od-title">{t('tracksTitle')}</h2>
              <button
                ref={hideRef}
                type="button"
                className="od-icon-btn"
                aria-label={t('hideTracks')}
                aria-expanded="true"
                aria-controls={labelledBy}
                aria-keyshortcuts="Control+B"
                title={`${t('hideTracks')} (Ctrl+B)`}
                onClick={onHide}
              >
                <SidebarIcon />
              </button>
            </div>
            <ul className="od-lanes">
              <li className={trackB ? 'od-lane' : 'od-lane od-lane-active'} aria-current={trackB ? undefined : 'true'}>
                <span className="od-letter">{t('trackALetter')}</span>
                <span className="od-lane-title">{t('trackAName')}</span>
                <span className={trackB ? 'od-dot' : 'od-dot od-dot-fill'} aria-hidden="true" />
              </li>
              <li className={trackB ? 'od-lane od-lane-active' : 'od-lane'} aria-current={trackB ? 'true' : undefined}>
                <span className="od-letter">{t('trackBLetter')}</span>
                <span className="od-lane-title">{t('trackBName')}</span>
                <span className={trackB ? 'od-dot od-dot-fill' : 'od-dot'} aria-hidden="true" />
              </li>
            </ul>
            <h3 id={lifeId} className="od-section">
              {t('lifecycle')}
            </h3>
            <ol className="od-steps" aria-labelledby={lifeId}>
              {STAGES.map((id, step) => {
                const done = step < index
                const current = id === stage
                return (
                  <li key={id} className={current ? 'od-step od-step-current' : done ? 'od-step od-step-done' : 'od-step od-step-future'}>
                    <button type="button" aria-current={current ? 'step' : undefined} onClick={() => onRequestStage(id)}>
                      <span className="od-step-mark" aria-hidden="true">
                        {done ? <CheckIcon size={14} /> : <span className="od-num">{step + 1}</span>}
                      </span>
                      <span>{stageName(id)}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="od-step-nav">
              <button
                type="button"
                className="od-ghost"
                disabled={prev === undefined}
                aria-keyshortcuts="Alt+ArrowUp"
                onClick={() => {
                  if (prev !== undefined) onRequestStage(prev)
                }}
              >
                {t('stagePrev')}
              </button>
              <button
                type="button"
                className="od-ghost"
                disabled={next === undefined}
                aria-keyshortcuts="Alt+ArrowDown"
                onClick={() => {
                  if (next !== undefined) onRequestStage(next)
                }}
              >
                {t('stageNext')}
              </button>
            </div>
          </div>
        )}
      </aside>
  )
}
