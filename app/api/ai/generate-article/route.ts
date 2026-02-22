import { NextResponse } from 'next/server';
import { runGroqChat } from '@/lib/ai/groq';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { topicTitle, chapterTitle, subjectTitle, customPrompt } = await request.json();

    const content = await runGroqChat(
      [
        {
          role: 'system',
          content:
            'You are writing a concise but accurate Bangla/English mixed curriculum article for Bangladesh NCTB students. Output valid Markdown with section headers, formulas in LaTeX, and one short practice section.',
        },
        {
          role: 'user',
          content: `Create an article draft for this topic: ${topicTitle}.
${chapterTitle ? `Chapter: ${chapterTitle}` : ''}
${subjectTitle ? `Subject: ${subjectTitle}` : ''}
${customPrompt ? `Additional Instructions: ${customPrompt}` : ''}`,
        },
      ],
      0.3,
    );

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from('ai_interactions').insert({
      user_id: user?.id ?? null,
      interaction_type: 'generate_article',
      input_payload: { topicTitle, chapterTitle, subjectTitle, customPrompt },
      output_payload: { markdown: content },
    });

    return NextResponse.json({ title: topicTitle, markdown: content });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
