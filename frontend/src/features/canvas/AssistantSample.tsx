import { useState } from 'react'
import { t } from '../../platform/i18n/t'
import { Mark } from './marks'
import styles from './insightStudio.module.css'

const THREAD = [
  { origin: 'investor', body: 'VCB phiên mẫu đang quanh giá tham chiếu.' },
  { origin: 'ai', body: 'Phiên mẫu đóng cửa trên giá tham chiếu. Đoạn này chỉ để dựng hội thoại.' },
  { origin: 'investor', body: 'Hãy chỉ tôi các ô bằng chứng trong studio.' },
  { origin: 'ai', body: 'Các ô bên dưới là khung mẫu, chưa phải kết luận đã kiểm chứng.' },
] as const

export function AssistantSample() {
  const [panel, setPanel] = useState<'tools' | 'context' | null>(null)
  return (
    <div className={styles.assistantSample}>
      <div className={styles.thread} aria-label={t('shell.assistant.thread')}>
        {THREAD.map((message) => (
          <p key={message.body} data-origin={message.origin} className={message.origin === 'ai' ? styles.bubbleAi : styles.bubble}>
            {message.origin === 'ai' ? (
              <span className={styles.mark}>
                <Mark name="ai" />
                {t('shell.studio.ai')}
              </span>
            ) : null}
            {message.body}
          </p>
        ))}
        <p className={styles.answering}>
          <span className={styles.spinner} aria-hidden="true" />
          {t('shell.assistant.answering')}{' '}
          <button type="button" className={styles.ghost}>{t('shell.assistant.stop')}</button>
        </p>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} aria-expanded={panel === 'tools'} onClick={() => setPanel((current) => (current === 'tools' ? null : 'tools'))}>
          <Mark name="tools" size={14} />
          {t('shell.assistant.tools')}
        </button>
        <button type="button" className={styles.ghost} aria-expanded={panel === 'context'} onClick={() => setPanel((current) => (current === 'context' ? null : 'context'))}>
          <Mark name="context" size={14} />
          {t('shell.assistant.context')}
        </button>
      </div>
      {panel === 'tools' ? (
        <ul className={styles.menu}>
          <li><Mark name="prices" size={14} />{t('shell.assistant.toolPrices')}</li>
          <li><Mark name="news" size={14} />{t('shell.assistant.toolNews')}</li>
          <li><Mark name="technicals" size={14} />{t('shell.assistant.toolTechnicals')}</li>
          <li><Mark name="financials" size={14} />{t('shell.assistant.toolFinancials')}</li>
        </ul>
      ) : null}
      {panel === 'context' ? <p className={styles.chip}>{t('shell.assistant.contextBody')}</p> : null}
    </div>
  )
}
