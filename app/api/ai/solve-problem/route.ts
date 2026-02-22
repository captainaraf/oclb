import { NextResponse } from 'next/server';
import { runGroqChat } from '@/lib/ai/groq';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { question } = await request.json();

    const answer = await runGroqChat(
      [
        {
          role: 'system',
          content:
            'Solve the student problem step-by-step. Use Markdown, include formulas in LaTeX, clearly explain assumptions, and add a final short answer section.',
        },
        {
          role: 'user',
          content: question,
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
      interaction_type: 'solve_problem',
      input_payload: { question },
      output_payload: { answer },
    });

    return NextResponse.json({ answer });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
