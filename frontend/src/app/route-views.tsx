import { Navigate, useParams } from 'react-router-dom'
import { parseSymbol, parseTrack } from '../platform/workspace/routeParams'
import { NotFoundFrame } from './router'

/** Final1920 opens on this sample. `/sandbox` with no symbol lands here. */
const SAMPLE_SYMBOL = 'VCB'

export function TrackView() {
  const { track } = useParams()
  const parsed = parseTrack(track)
  if (!parsed) return <NotFoundFrame />
  if (parsed === 'sandbox') return <Navigate to={`/sandbox/${SAMPLE_SYMBOL}`} replace />
  return <div data-track-ready="" />
}

export function SymbolView() {
  const { track, symbol } = useParams()
  if (!parseTrack(track) || !parseSymbol(symbol)) return <NotFoundFrame />
  return parseTrack(track) === 'sandbox' ? <div data-chart-slot="" /> : <div data-track-ready="" />
}
