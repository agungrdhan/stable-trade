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

  const prompt = `You are analyzing a XAUUSD trading chart. Evaluate each checklist item based on what is visible in the chart.

Checklist items:
${itemsList}

Return ONLY a valid JSON object (no markdown fences, no explanation) in this exact format:
{
  "items": [
    { "index": 0, "met": true, "suggestion": "" },
    { "index": 1, "met": false, "suggestion": "Brief actionable suggestion" }
  ],
  "summary": "One concise sentence overall assessment"
}

Rules:
- For items clearly visible and met, set "met": true and "suggestion": ""
- For items not met or not clearly visible, set "met": false and provide a brief actionable suggestion
- Be conservative: if you cannot confirm an item from the chart, mark it false`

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
