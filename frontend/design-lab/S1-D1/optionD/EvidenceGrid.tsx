import { OriginBadge } from './chrome'
import { cards } from './copy.vi'
import { InsightChart } from './Sparkline'

export function EvidenceGrid({ maximized = false }: { maximized?: boolean }) {
  return (
    <div className="od-evidence">
      {cards.map((card) => (
        <article key={card.kind} data-origin={card.origin} className="od-card">
          <div className="od-card-head">
            <h3>{card.title}</h3>
            <OriginBadge origin={card.origin} />
          </div>
          <p>{card.body}</p>
          <InsightChart kind={card.kind} size={maximized ? 'large' : 'compact'} />
        </article>
      ))}
    </div>
  )
}
