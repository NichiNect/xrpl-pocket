export default defineEventHandler(async (event) => {
  const apiKey = getHeader(event, 'x-api-key') || process.env.XAMAN_API_KEY
  const apiSecret = getHeader(event, 'x-api-secret') || process.env.XAMAN_API_SECRET

  if (!apiKey || !apiSecret) {
    throw createError({ statusCode: 400, statusMessage: 'Missing Xaman API credentials' })
  }

  const body = await readBody(event)

  const response = await fetch('https://xumm.app/api/v1/platform/payload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
      'X-API-Secret': apiSecret,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: `Xaman API error: ${response.statusText}`,
    })
  }

  return response.json()
})
