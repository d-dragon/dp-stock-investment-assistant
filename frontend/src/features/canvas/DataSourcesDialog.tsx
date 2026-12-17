import { useId, useState } from 'react'
import { t } from '../../platform/i18n/t'
import styles from './insightStudio.module.css'

const METHODS = ['shell.studio.upload', 'shell.studio.paste', 'shell.studio.connect', 'shell.studio.ask'] as const

const QUEUE = [
  { symbol: 'VCB', status: 'shell.studio.queued', source: 'shell.studio.user' },
  { symbol: 'VCB', status: 'shell.studio.parsing', source: 'shell.studio.agent' },
  { symbol: 'FPT', status: 'shell.studio.mapping', source: 'shell.studio.user' },
  { symbol: 'BID', status: 'shell.studio.ready', source: 'shell.studio.user' },
  { symbol: 'HPG', status: 'shell.studio.failed', source: 'shell.studio.agent' },
] as const

export function DataSourcesDialog({ onClose }: { onClose: () => void }) {
  const titleId = useId()
  const [method, setMethod] = useState<(typeof METHODS)[number]>('shell.studio.upload')
  return (
    <dialog open className={styles.dialog} aria-labelledby={titleId}>
      <h2 id={titleId}>{t('shell.studio.sources')}</h2>
      <h3>{t('shell.studio.add')}</h3>
      <div role="tablist" aria-label={t('shell.studio.add')}>
        {METHODS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={method === key}
            onClick={() => setMethod(key)}
          >
            {t(key)}
          </button>
        ))}
      </div>
      {method === 'shell.studio.upload' ? <p>{t('shell.studio.drop')}</p> : null}
      <h3>{t('shell.studio.queue')}</h3>
      <ul className={styles.queue}>
        {QUEUE.map((item) => (
          <li key={`${item.symbol}-${item.status}`}>
            <span>{item.symbol}</span>
            <span>{t(item.source)}</span>
            <span>{t(item.status)}</span>
          </li>
        ))}
      </ul>
      <h3>{t('shell.studio.columns')}</h3>
      <p>{t('shell.studio.map')}</p>
      <div className={styles.actions}>
        <button type="button" onClick={onClose}>
          {t('shell.switch.cancel')}
        </button>
      </div>
    </dialog>
  )
}
