/**
 * Vietnamese information for Option D: insight text, chat, and chart summaries.
 * Chrome lives in strings.en.ts.
 */
import type { ChartKind } from './model'

export const issuerName = 'Vietcombank'

export const insightLead = 'Khối ngoại mua ròng VCB trong phiên mẫu.'

export interface CardCopy {
  origin: 'investor' | 'ai'
  kind: ChartKind
  title: string
  body: string
}

export const cards: readonly CardCopy[] = [
  {
    origin: 'investor',
    kind: 'close',
    title: 'Giá đóng cửa',
    body: 'Đường giá đóng cửa của 30 nến gần nhất trong phiên mẫu.',
  },
  {
    origin: 'investor',
    kind: 'volume',
    title: 'Khối lượng khớp',
    body: 'Các cột khối lượng của 30 nến gần nhất. Đơn vị là cổ phiếu.',
  },
  {
    origin: 'ai',
    kind: 'flow',
    title: 'Cơ cấu dòng tiền',
    body: 'Tỷ trọng mẫu của khối ngoại, tự doanh và cá nhân. Chưa phải số liệu đã kiểm chứng.',
  },
  {
    origin: 'ai',
    kind: 'peers',
    title: 'Nhóm cổ phiếu cùng ngành',
    body: 'Mức thay đổi mẫu của một số mã ngân hàng. VCB lấy từ phiên mẫu, các mã còn lại là số giả lập.',
  },
  {
    origin: 'ai',
    kind: 'earnings',
    title: 'Lợi nhuận bốn quý',
    body: 'Lợi nhuận sau thuế mẫu của bốn quý gần nhất. Đơn vị là tỷ đồng.',
  },
]

export const chatSeed: readonly { id: string; origin: 'ai' | 'investor'; body: string }[] = [
  { id: 'm1', origin: 'investor', body: 'VCB phiên mẫu đang quanh giá tham chiếu.' },
  { id: 'm2', origin: 'ai', body: 'Phiên mẫu đóng cửa trên giá tham chiếu. Đoạn này chỉ để dựng hội thoại.' },
  { id: 'm3', origin: 'investor', body: 'Hãy chỉ tôi các ô bằng chứng trong studio.' },
  { id: 'm4', origin: 'ai', body: 'Các ô bên dưới là khung mẫu, chưa phải kết luận đã kiểm chứng.' },
]

export const flowSeries = [
  { key: 'foreign', label: 'Ngoại' },
  { key: 'proprietary', label: 'Tự doanh' },
  { key: 'retail', label: 'Cá nhân' },
] as const

export const earningsUnit = 'tỷ đồng'
export const volumeUnit = 'cổ phiếu'

export function closeSummary(count: number, first: string, last: string, low: string, high: string): string {
  return `Dữ liệu mẫu. Đường giá đóng cửa ${count} nến, bắt đầu ${first}, kết thúc ${last}, thấp nhất ${low}, cao nhất ${high}. Đơn vị nghìn đồng.`
}

export function volumeSummary(count: number, low: string, high: string, last: string): string {
  return `Dữ liệu mẫu. ${count} cột khối lượng, đơn vị cổ phiếu. Thấp nhất ${low}, cao nhất ${high}, cột cuối ${last}.`
}

export function flowSummary(): string {
  return 'Dữ liệu mẫu. Cột chồng tỷ trọng khối ngoại, tự doanh và cá nhân trong năm phiên. Đơn vị phần trăm.'
}

export function peersSummary(parts: readonly string[]): string {
  return `Dữ liệu mẫu. Mức thay đổi của các mã cùng ngành: ${parts.join(', ')}.`
}

export function earningsSummary(parts: readonly string[]): string {
  return `Dữ liệu mẫu. Lợi nhuận bốn quý, đơn vị tỷ đồng: ${parts.join(', ')}.`
}

export function dockSummary(
  mode: 'candle' | 'line',
  count: number,
  low: string,
  high: string,
  range: string,
  cap: string,
): string {
  const title = mode === 'candle' ? 'Biểu đồ nến VCB, dữ liệu mô phỏng.' : 'Biểu đồ đường VCB, dữ liệu mô phỏng.'
  const shape = mode === 'candle' ? 'Nến tăng để rỗng, nến giảm tô đặc.' : 'Đường một nét cho giá đóng cửa.'
  return `${title} ${count} nến. Thang giá từ ${low} đến ${high}. ${shape} Cột khối lượng cùng hướng với nến, độ đậm một nửa. Cột cao hơn phân vị 95 vẽ đầy khung và có khuyết. Mốc trần khối lượng vẽ ${cap} cổ phiếu. Khung ${range}.`
}
