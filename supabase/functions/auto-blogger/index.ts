import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    const groqKey = Deno.env.get('GROQ_API_KEY');

    // Check if a specific topicId was provided
    const body = await req.json().catch(() => ({}));
    const specificTopicId = body?.topicId;

    let task;

    if (specificTopicId) {
      // Fetch specific topic by ID
      const { data, error } = await supabase
        .from('topic_queue')
        .select('*')
        .eq('id', specificTopicId)
        .single();
      
      if (error || !data) {
        return new Response(JSON.stringify({ message: "Topic not found.", success: false }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      task = data;
    } else {
      // Fetch next pending topic
      const { data, error } = await supabase
        .from('topic_queue')
        .select('*')
        .eq('status', 'pending')
        .limit(1)
        .single();

      if (error || !data) {
        return new Response(JSON.stringify({ message: "No pending topics found. Queue is empty.", success: false }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      task = data;
    }

    console.log(`Processing topic: ${task.keyword}`);

    // 2. MARK AS PROCESSING (Prevents double posting if script runs twice)
    await supabase.from('topic_queue').update({ status: 'processing' }).eq('id', task.id);

    // 3. GENERATE CONTENT (OpenAI)
    const prompt = `Write a high-quality, SEO-optimized blog post about "${task.keyword}".
    Output ONLY a valid JSON object (no markdown, no code fences) with these exact keys:
    - title: Catchy title
    - slug: URL-friendly-slug (lowercase, hyphens only)
    - excerpt: 150 char summary
    - content: Full HTML article (use <h2>, <p>, <ul>, <strong>). Do not use <h1>.
    - keywords: comma separated tags`;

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
      })
    });

    const aiData = await aiResponse.json();
    
    if (!aiData.choices || !aiData.choices[0]?.message?.content) {
      console.error('OpenAI response error:', JSON.stringify(aiData));
      await supabase.from('topic_queue').update({ status: 'failed' }).eq('id', task.id);
      throw new Error('Invalid AI response: ' + JSON.stringify(aiData));
    }
    
    let generatedPost;
    try {
      // Clean potential markdown code fences
      let content = aiData.choices[0].message.content.trim();
      if (content.startsWith('```json')) content = content.slice(7);
      if (content.startsWith('```')) content = content.slice(3);
      if (content.endsWith('```')) content = content.slice(0, -3);
      generatedPost = JSON.parse(content.trim());
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Content:', aiData.choices[0].message.content);
      await supabase.from('topic_queue').update({ status: 'failed' }).eq('id', task.id);
      throw new Error('Failed to parse AI response as JSON');
    }

    // 4. PUBLISH TO BLOG
    const { data: blog, error: insertError } = await supabase
      .from('blogs')
      .insert({
        title: generatedPost.title,
        slug: generatedPost.slug,
        excerpt: generatedPost.excerpt,
        content: generatedPost.content,
        author: "Codaptive AI",
        is_published: true,
        published_at: new Date().toISOString(),
        // You can integrate Unsplash API here later for real images
        cover_image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d" 
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // 5. UPDATE QUEUE STATUS
    await supabase.from('topic_queue').update({ status: 'completed' }).eq('id', task.id);

    // 6. TRIGGER GOOGLE INDEXING
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/google-indexing`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url: `https://codaptive.online/blog/${blog.slug}` })
    });

    return new Response(JSON.stringify({ success: true, topic: task.keyword, url: blog.slug }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: unknown) {
    // If it fails, mark as failed so we can check later
    // Note: We need 'task' in scope to do this properly, 
    // but for simplicity in this snippet, we just log the error.
    console.error(error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})