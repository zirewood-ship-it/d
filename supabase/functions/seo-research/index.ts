import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface SeoResearchRequest {
  type: 'trending_topics' | 'enrich_keywords';
  industry?: string;
  seedKeyword?: string;
  existingKeywords?: string[];
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const groqKey = Deno.env.get('GROQ_API_KEY');
    if (!groqKey) {
      console.error('GROQ_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'AI API not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { type, industry, seedKeyword, existingKeywords }: SeoResearchRequest = await req.json();
    console.log(`SEO Research request: type=${type}, industry=${industry}, seed=${seedKeyword}`);

    let prompt = '';

    if (type === 'trending_topics') {
      prompt = `You are an SEO expert specializing in ${industry || 'digital technology and web development'}.

Generate 10 trending blog topic ideas that are:
- Highly searchable and relevant in 2025
- Optimized for SEO with high search volume potential
- Actionable and valuable for readers
- Suitable for a professional agency blog

For each topic, provide:
1. A compelling blog title (50-60 chars)
2. Primary keyword (what people search for)
3. Search intent (informational/transactional/navigational)
4. Estimated difficulty (low/medium/high)
5. Why it's trending now

Respond in JSON format:
{
  "topics": [
    {
      "title": "Blog Title Here",
      "primaryKeyword": "main keyword",
      "searchIntent": "informational",
      "difficulty": "medium",
      "trendReason": "Brief explanation of why this is hot now"
    }
  ]
}`;
    } else if (type === 'enrich_keywords') {
      const existing = existingKeywords?.join(', ') || 'none';
      prompt = `You are an SEO keyword research expert.

Given the seed keyword: "${seedKeyword || 'web development'}"
Existing keywords: ${existing}

Generate a comprehensive keyword strategy with:

1. **Long-tail keywords** (5-7 words, low competition, high intent)
2. **LSI keywords** (semantically related terms)
3. **Question keywords** (what people ask)
4. **Commercial intent keywords** (buyer-focused)
5. **Trending variations** (2025 specific)

For each keyword, estimate:
- Monthly search volume (low/medium/high)
- Competition level (low/medium/high)
- CPC potential (low/medium/high)

Respond in JSON format:
{
  "seedKeyword": "${seedKeyword}",
  "enrichedKeywords": {
    "longTail": [
      { "keyword": "...", "volume": "medium", "competition": "low", "cpc": "medium" }
    ],
    "lsi": [
      { "keyword": "...", "volume": "high", "competition": "medium", "cpc": "low" }
    ],
    "questions": [
      { "keyword": "how to...", "volume": "high", "competition": "low", "cpc": "low" }
    ],
    "commercial": [
      { "keyword": "best... services", "volume": "medium", "competition": "high", "cpc": "high" }
    ],
    "trending": [
      { "keyword": "... 2025", "volume": "medium", "competition": "low", "cpc": "medium" }
    ]
  },
  "summary": "Brief strategy recommendation"
}`;
    } else {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid request type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Calling Groq API for SEO research...');
    
    const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('Groq API error:', errorText);
      return new Response(
        JSON.stringify({ success: false, error: 'AI API request failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error('No content in AI response');
      return new Response(
        JSON.stringify({ success: false, error: 'No response from AI' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const parsedContent = JSON.parse(content);
    console.log('SEO research completed successfully');

    return new Response(
      JSON.stringify({ success: true, data: parsedContent }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('SEO research error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
