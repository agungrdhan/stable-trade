export interface ChartAnalysisItem {
  index: number
  met: boolean
  suggestion: string
}

export interface ChartAnalysis {
  items: ChartAnalysisItem[]
  summary: string
}

export async function analyzeChart(
  apiKey: string,
  imageBase64: string,
  checklistItems: string[]
): Promise<ChartAnalysis> {
  const match = imageBase64.match(/^data:([^;]+);base64,(.+)$/)
  if (!match) throw new Error('Invalid image format')
  const [, mediaType, base64Data] = match

  const itemsList = checklistItems.map((text, i) => `${i}. ${text}`).join('\n')

  const prompt = `You are a professional XAUUSD (Gold) trading analyst reviewing a chart screenshot.

Evaluate each checklist item against what is CLEARLY VISIBLE in the chart, then give specific, number-rich feedback for every unmet condition.

Checklist items:
${itemsList}

Return ONLY a valid JSON object (no markdown fences, no explanation):
{
  "items": [
    { "index": 0, "met": true, "suggestion": "" },
    { "index": 1, "met": false, "suggestion": "EMA 21 is currently near ~4,344 and still sloping downward. Price needs a confirmed close above 4,344 and the EMA must begin turning up before this condition is met." }
  ],
  "summary": "Specific 1–2 sentence verdict — name the key price level or EMA value in play and the single thing the trader must wait for before entering."
}

Rules:
- met=true → suggestion must be exactly ""
- met=false → suggestion must be specific: state what is wrong, quote any price/EMA level readable from the chart, and describe exactly what must change (1–2 sentences)
- If a price level, EMA value, or key number is visible on the chart, always include it in the suggestion
- Be conservative: if you cannot clearly confirm a condition, mark it false
- Never give vague feedback like "not confirmed" — always tell the trader the specific number or setup they need to see`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64Data },
            },
            { type: 'text', text: prompt },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error((err as { error?: { message?: string } })?.error?.message ?? `API error ${response.status}`)
  }

  const data = await response.json()
  const text: string = data.content?.[0]?.text ?? ''

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Could not parse AI response')

  return JSON.parse(jsonMatch[0]) as ChartAnalysis
}
