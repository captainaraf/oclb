import { NextResponse } from 'next/server';
import { runGroqChat } from '@/lib/ai/groq';
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface SubjectRef {
  title: string;
}

interface ChapterRef {
  slug: string;
  title: string;
  chapter_no: number;
  subject: SubjectRef | SubjectRef[] | null;
}

interface TopicRow {
  slug: string;
  title: string;
  topic_no: number;
  chapter: ChapterRef | ChapterRef[] | null;
}

export async function POST(request: Request) {
  try {
    const { problem } = await request.json();
    const supabase = await createSupabaseServerClient();

    const { data: topics } = await supabase
      .from('curriculum_topics')
      .select(
        `
        slug,
        title,
        topic_no,
        chapter:curriculum_chapters!inner(
          slug,
          title,
          chapter_no,
          subject:curriculum_subjects!inner(title)
        )
        `,
      )
      .limit(120);

    const topicContext = ((topics ?? []) as TopicRow[])
      .map((topicRecord) => {
        const chapter = Array.isArray(topicRecord.chapter) ? topicRecord.chapter[0] : topicRecord.chapter;
        const subject = Array.isArray(chapter?.subject) ? chapter.subject[0] : chapter?.subject;
        return `- ${subject?.title ?? 'Subject'} | Chapter ${chapter?.chapter_no}: ${chapter?.title} | Topic ${topicRecord.topic_no}: ${topicRecord.title} (${topicRecord.slug})`;
      })
      .join('\n');

    const recommendation = await runGroqChat(
      [
        {
          role: 'system',
          content:
            'Recommend the best topics to learn first for solving the student problem. Keep the response concise with 1) suggested topic(s) 2) why 3) next 2 micro-steps.',
        },
        {
          role: 'user',
          content: `Problem: ${problem}\n\nAvailable topics:\n${topicContext}`,
        },
      ],
      0.2,
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from('ai_interactions').insert({
      user_id: user?.id ?? null,
      interaction_type: 'recommend_topic',
      input_payload: { problem },
      output_payload: { recommendation },
    });

    return NextResponse.json({ recommendation });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
