import { CheckIcon, SparkleIcon } from './icons'
import { t } from './strings.en'

export function SampleTag() {
  return <span className="od-sample">{t('sample')}</span>
}

export function OriginBadge({ origin }: { origin: 'ai' | 'investor' }) {
  if (origin === 'ai') {
    return (
      <span className="od-badge">
        <SparkleIcon size={14} />
        {t('badgeAi')}
      </span>
    )
  }
  return (
    <span className="od-badge">
      <CheckIcon size={14} />
      {t('badgeVerified')}
    </span>
  )
}
