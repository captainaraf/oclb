import { assertGroqConfig, env } from '@/lib/env';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function runGroqChat(messages: Message[], temperature = 0.2) {
  assertGroqConfig();

  const response = await fetch(`${env.groqBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.groqApiKey}`,
    },
    body: JSON.stringify({
      model: env.groqModel,
      messages,
      temperature,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq request failed: ${response.status} ${errorText}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;

  if (!content || typeof content !== 'string') {
    throw new Error('Groq returned an empty response');
  }

  return content;
}
