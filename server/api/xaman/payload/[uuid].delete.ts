export default defineEventHandler(async (event) => {
  const uuid = getRouterParam(event, 'uuid')
  const apiKey = getHeader(event, 'x-api-key') || process.env.XAMAN_API_KEY
  const apiSecret = getHeader(event, 'x-api-secret') || process.env.XAMAN_API_SECRET

  if (!uuid || !apiKey || !apiSecret) {
    throw createError({ statusCode: 400, statusMessage: 'Missing payload UUID or Xaman credentials' })
  }

  const response = await fetch(`https://xumm.app/api/v1/platform/payload/${encodeURIComponent(uuid)}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
      'X-API-Secret': apiSecret,
    },
  })

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: `Xaman API error: ${response.statusText}`,
    })
  }

  return response.json()
})
