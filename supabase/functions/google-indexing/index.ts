import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Helper to create JWT
async function createJWT(clientEmail: string, privateKey: CryptoKey): Promise<string> {
  const header = { alg: 'RS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/indexing',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  }

  const encoder = new TextEncoder()
  const headerB64 = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const payloadB64 = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const unsignedToken = `${headerB64}.${payloadB64}`

  const signature = await crypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    privateKey,
    encoder.encode(unsignedToken)
  )

  const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')

  return `${unsignedToken}.${signatureB64}`
}

// Parse PEM private key
async function importPrivateKey(pemKey: string): Promise<CryptoKey> {
  // Clean the key - handle various formats
  let cleanKey = pemKey
    .replace(/\\n/g, '\n')
    .replace(/['"]/g, '')
    .trim()

  // Extract the base64 content
  const pemHeader = '-----BEGIN PRIVATE KEY-----'
  const pemFooter = '-----END PRIVATE KEY-----'
  
  if (cleanKey.includes(pemHeader)) {
    cleanKey = cleanKey
      .replace(pemHeader, '')
      .replace(pemFooter, '')
      .replace(/\s+/g, '')
  } else {
    // If no headers, assume it's raw base64
    cleanKey = cleanKey.replace(/\s+/g, '')
  }

  // Decode base64 to binary
  const binaryString = atob(cleanKey)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }

  return await crypto.subtle.importKey(
    'pkcs8',
    bytes.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  )
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url, action = 'index', type = 'URL_UPDATED' } = await req.json()

    if (!url) {
      throw new Error('URL is required')
    }

    console.log(`Processing request - URL: ${url}, Action: ${action}`)

    const clientEmail = Deno.env.get('GOOGLE_CLIENT_EMAIL')
    const privateKeyRaw = Deno.env.get('GOOGLE_PRIVATE_KEY')

    if (!clientEmail || !privateKeyRaw) {
      console.error('Missing Google credentials')
      throw new Error('Google credentials not configured.')
    }

    // Import the private key
    const privateKey = await importPrivateKey(privateKeyRaw)
    const jwt = await createJWT(clientEmail, privateKey)

    // Exchange JWT for access token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
    })

    if (!tokenRes.ok) {
      const errText = await tokenRes.text()
      throw new Error(`Google Auth Failed: ${errText}`)
    }

    const { access_token: accessToken } = await tokenRes.json()

    // Check status or submit for indexing
    if (action === 'status') {
      // GET request to check URL status
      const statusRes = await fetch(
        `https://indexing.googleapis.com/v3/urlNotifications/metadata?url=${encodeURIComponent(url)}`,
        {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      )

      if (!statusRes.ok) {
        if (statusRes.status === 404) {
          return new Response(JSON.stringify({
            success: true,
            url: url,
            status: 'NOT_INDEXED',
            message: 'URL has not been submitted for indexing yet',
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
        const errData = await statusRes.json()
        throw new Error(errData.error?.message || 'Failed to get status')
      }

      const statusData = await statusRes.json()
      return new Response(JSON.stringify({
        success: true,
        url: url,
        status: 'SUBMITTED',
        latestUpdate: statusData.latestUpdate,
        latestRemove: statusData.latestRemove,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Submit URL for indexing
    const indexingRes = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ url, type }),
    })

    const contentType = indexingRes.headers.get('content-type') || ''
    if (contentType.includes('text/html')) {
      const html = await indexingRes.text()
      const title = html.match(/<title>(.*?)<\/title>/)?.[1] || 'Unknown Error'
      throw new Error(`Google API Error: ${title}. Ensure service account has owner access in Search Console.`)
    }

    const result = await indexingRes.json()
    if (!indexingRes.ok) {
      throw new Error(result.error?.message || 'Indexing request failed')
    }

    console.log('Indexing successful:', result)

    return new Response(JSON.stringify({
      success: true,
      url: url,
      type: type,
      result: result,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Google Indexing error:', message)
    return new Response(JSON.stringify({ 
      success: false,
      error: message 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
