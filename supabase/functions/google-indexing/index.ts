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
    const { url, type = 'URL_UPDATED' } = await req.json()

    if (!url) {
      throw new Error('URL is required')
    }

    console.log(`Processing indexing request for: ${url}, type: ${type}`)

    const clientEmail = Deno.env.get('GOOGLE_CLIENT_EMAIL')
    const privateKeyRaw = Deno.env.get('GOOGLE_PRIVATE_KEY')

    if (!clientEmail || !privateKeyRaw) {
      console.error('Missing Google credentials')
      throw new Error('Google credentials not configured. Please add GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY secrets.')
    }

    console.log(`Using service account: ${clientEmail}`)

    // Import the private key
    let privateKey: CryptoKey
    try {
      privateKey = await importPrivateKey(privateKeyRaw)
      console.log('Private key imported successfully')
    } catch (keyError) {
      console.error('Failed to import private key:', keyError)
      throw new Error(`Failed to parse private key: ${keyError instanceof Error ? keyError.message : 'Unknown error'}`)
    }

    // Generate JWT
    const jwt = await createJWT(clientEmail, privateKey)
    console.log('JWT generated successfully')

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
      console.error('Token exchange failed:', errText)
      throw new Error(`Google Auth Failed: ${errText}`)
    }

    const tokenData = await tokenRes.json()
    const accessToken = tokenData.access_token
    console.log('Access token obtained successfully')

    // Submit URL to Indexing API
    const indexingRes = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        url: url,
        type: type, // URL_UPDATED or URL_DELETED
      }),
    })

    const contentType = indexingRes.headers.get('content-type') || ''
    
    if (contentType.includes('text/html')) {
      const html = await indexingRes.text()
      const title = html.match(/<title>(.*?)<\/title>/)?.[1] || 'Unknown Error'
      console.error('Google returned HTML error page:', title)
      throw new Error(`Google API Error: ${title}. Ensure the service account has owner access in Search Console.`)
    }

    const result = await indexingRes.json()

    if (!indexingRes.ok) {
      console.error('Indexing API error:', result)
      throw new Error(result.error?.message || 'Indexing API request failed')
    }

    console.log('Indexing request successful:', result)

    return new Response(JSON.stringify({
      success: true,
      url: url,
      type: type,
      result: result,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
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
