import type { Trade } from '@/lib/schemas'

export function tradesToJson(trades: Trade[]): string {
  return JSON.stringify(trades, null, 2)
}

const CSV_COLUMNS: (keyof Trade)[] = [
  'id',
  'datetime',
  'direction',
  'entry',
  'stop',
  'target',
  'lot',
  'signalId',
  'checklistScore',
  'result',
  'pnl',
  'notes',
]

export function tradesToCsv(trades: Trade[]): string {
  const header = CSV_COLUMNS.join(',')
  const rows = trades.map((trade) =>
    CSV_COLUMNS.map((col) => {
      const value = trade[col]
      const stringValue = value === null || value === undefined ? '' : String(value)
      return `"${stringValue.replace(/"/g, '""')}"`
    }).join(',')
  )
  return [header, ...rows].join('\n')
}

export function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
