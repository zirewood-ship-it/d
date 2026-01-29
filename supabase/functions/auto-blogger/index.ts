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
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    
    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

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

    // 3. GENERATE COMPREHENSIVE BLOG CONTENT using Lovable AI
    const prompt = `You are an expert content writer for a software development agency called Codaptive Solutions. 
Write a comprehensive, in-depth, SEO-optimized blog post about "${task.keyword}".

REQUIREMENTS:
- The article must be at least 2000 words long
- Include a compelling introduction with a hook
- Break down into 5-7 major sections with H2 headers
- Include subsections with H3 headers where appropriate
- Add practical examples, code snippets (if relevant), and real-world use cases
- Include statistics, data points, or industry insights where applicable
- Add a conclusion with key takeaways
- Make it engaging, informative, and actionable for readers
- Use proper HTML formatting throughout

OUTPUT FORMAT - Return ONLY a valid JSON object (no markdown, no code fences):
{
  "title": "Compelling, SEO-friendly title (50-60 characters ideal)",
  "slug": "url-friendly-slug-with-hyphens",
  "excerpt": "Engaging 150-160 character meta description that entices clicks",
  "content": "Full HTML article with proper structure. Use <h2> for main sections, <h3> for subsections, <p> for paragraphs, <ul>/<ol> for lists, <strong> for emphasis, <code> for inline code, <pre><code> for code blocks. DO NOT use <h1>. Include at least 5 major sections.",
  "keywords": "comma, separated, relevant, seo, keywords, for, the, topic"
}

Make the content authoritative, detailed, and valuable. Each section should be substantial (200-400 words minimum).`;

    console.log('Calling Lovable AI Gateway...');
    
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      })
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI Gateway error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        await supabase.from('topic_queue').update({ status: 'pending' }).eq('id', task.id);
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      if (aiResponse.status === 402) {
        await supabase.from('topic_queue').update({ status: 'pending' }).eq('id', task.id);
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      throw new Error(`AI Gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    
    if (!aiData.choices || !aiData.choices[0]?.message?.content) {
      console.error('AI response error:', JSON.stringify(aiData));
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
      
      // Try to extract JSON from the content
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        content = jsonMatch[0];
      }
      
      generatedPost = JSON.parse(content.trim());
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Content:', aiData.choices[0].message.content);
      await supabase.from('topic_queue').update({ status: 'failed' }).eq('id', task.id);
      throw new Error('Failed to parse AI response as JSON');
    }

    // Validate required fields
    if (!generatedPost.title || !generatedPost.slug || !generatedPost.content) {
      console.error('Missing required fields in generated post:', generatedPost);
      await supabase.from('topic_queue').update({ status: 'failed' }).eq('id', task.id);
      throw new Error('Generated post is missing required fields');
    }

    console.log(`Generated blog: "${generatedPost.title}" (${generatedPost.content.length} chars)`);

    // 4. GENERATE COVER IMAGE
    let coverImageUrl = "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d";
    
    try {
      console.log('Generating cover image...');
      const imagePrompt = `Professional blog header image for article about "${task.keyword}". Modern, clean design with tech aesthetic, abstract geometric shapes, gradient colors. No text.`;
      
      const imageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${lovableApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image',
          messages: [{ role: 'user', content: imagePrompt }],
          modalities: ['image', 'text'],
        })
      });

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        const base64Image = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        
        if (base64Image) {
          // Upload to Supabase Storage
          const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
          const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
          const fileName = `blog-cover-${Date.now()}.png`;
          
          const { error: uploadError } = await supabase.storage
            .from('blog-images')
            .upload(fileName, imageBytes, {
              contentType: 'image/png',
              upsert: false,
            });

          if (!uploadError) {
            const { data: urlData } = supabase.storage
              .from('blog-images')
              .getPublicUrl(fileName);
            coverImageUrl = urlData.publicUrl;
            console.log('Cover image uploaded:', coverImageUrl);
          } else {
            console.warn('Failed to upload cover image:', uploadError.message);
          }
        }
      } else {
        console.warn('Failed to generate cover image, using default');
      }
    } catch (imageError) {
      console.warn('Error generating cover image:', imageError);
    }

    // 5. PUBLISH TO BLOG
    const { data: blog, error: insertError } = await supabase
      .from('blogs')
      .insert({
        title: generatedPost.title,
        slug: generatedPost.slug,
        excerpt: generatedPost.excerpt || generatedPost.title,
        content: generatedPost.content,
        author: "Codaptive AI",
        is_published: true,
        published_at: new Date().toISOString(),
        cover_image: coverImageUrl
      })
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      await supabase.from('topic_queue').update({ status: 'failed' }).eq('id', task.id);
      throw insertError;
    }

    console.log(`Blog published: ${blog.slug}`);

    // 6. UPDATE QUEUE STATUS
    await supabase.from('topic_queue').update({ status: 'completed' }).eq('id', task.id);

    // 7. TRIGGER GOOGLE INDEXING
    try {
      await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/google-indexing`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: `https://codaptive.online/blog/${blog.slug}` })
      });
      console.log('Google indexing triggered');
    } catch (indexError) {
      console.warn('Failed to trigger Google indexing:', indexError);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      topic: task.keyword, 
      url: blog.slug,
      title: blog.title,
      contentLength: generatedPost.content.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: unknown) {
    console.error('Auto-blogger error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})