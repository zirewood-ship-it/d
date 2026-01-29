// @ts-ignore
import { create } from "https://deno.land/x/djwt@v3.0.1/mod.ts";
// @ts-ignore
import { decodeBase64 } from "jsr:@std/encoding/base64";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  // 1. Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    // 2. Load Secrets
    const clientEmail = Deno.env.get("GOOGLE_CLIENT_EMAIL");
    const privateKeyRaw = Deno.env.get("GOOGLE_PRIVATE_KEY");

    if (!clientEmail || !privateKeyRaw) {
      throw new Error("Missing Secrets in Supabase");
    }

    // 3. Surgical Key Cleaning (Fixes "Invalid character" & "Base64" errors)
    const pemContents = privateKeyRaw
      .replace(/['"]/g, "")                             // Removes accidental quotes
      .replace(/\\n/g, "\n")                             // Fixes escaped newlines
      .replace(/-----BEGIN PRIVATE KEY-----/g, "")       // Removes header
      .replace(/-----END PRIVATE KEY-----/g, "")         // Removes footer
      .replace(/\s+/g, "");                              // Removes whitespace

    // 4. Decode Key
    const binaryKey = decodeBase64(pemContents);
    const key = await crypto.subtle.importKey(
      "pkcs8",
      binaryKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"]
    );

    // 5. Generate JWT
    const now = Math.floor(Date.now() / 1000);
    const jwt = await create(
      { alg: "RS256", typ: "JWT" },
      {
        iss: clientEmail,
        scope: "https://www.googleapis.com/auth/indexing",
        aud: "https://oauth2.googleapis.com/token",
        exp: now + 3600,
        iat: now,
      },
      key
    );

    // 6. Get Access Token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      throw new Error(`Google Auth Failed: ${errText}`);
    }
    const { access_token } = await tokenRes.json();

    // 7. Send URL to Indexing API
    const googleRes = await fetch("https://indexing.googleapis.com/v1/urlNotifications:publish", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        "Authorization": `Bearer ${access_token}` 
      },
      body: JSON.stringify({ url, type: "URL_UPDATED" }),
    });

    // 8. Check for HTML Error Pages (The "Unexpected token <" fix)
    const contentType = googleRes.headers.get("content-type");
    if (contentType && contentType.includes("text/html")) {
      const html = await googleRes.text();
      const title = html.match(/<title>(.*?)<\/title>/)?.[1] || "Unknown Google Error";
      throw new Error(`Google Permission Error: ${title}. (Check 'Owner' status in Webmaster Central)`);
    }

    const result = await googleRes.json();

    return new Response(JSON.stringify(result), { 
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200 
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { 
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400 
    });
  }
});