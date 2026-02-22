import { NextResponse } from 'next/server';
import { runGroqChat } from '@/lib/ai/groq';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { topicTitle, title, markdown, customPrompt } = await request.json();

    const content = await runGroqChat(
      [
        {
          role: 'system',
          content:
            'Review the article for factual quality, clarity, and curriculum alignment. Return revised Markdown only. Keep formulas in LaTeX where useful and preserve educational tone.',
        },
        {
          role: 'user',
          content: `Topic: ${topicTitle}\nTitle: ${title}\n\nCurrent article:\n${markdown}
${customPrompt ? `\nReview Instructions: ${customPrompt}` : ''}`,
        },
      ],
      0.2,
    );

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from('ai_interactions').insert({
      user_id: user?.id ?? null,
      interaction_type: 'review_article',
      input_payload: { topicTitle, title, customPrompt },
      output_payload: { markdown: content },
    });

    return NextResponse.json({ title, markdown: content, summary: 'AI review completed. Please verify before publishing.' });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
