const OpenAI = require('openai');
const { getBot } = require('../config/bots');

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || undefined,
});
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
console.log('AI config:', {
  baseURL: JSON.stringify(process.env.OPENAI_BASE_URL),
  model: JSON.stringify(MODEL),
  keyLength: (process.env.OPENAI_API_KEY || '').length,
});

const TONES = {
  casual: 'friendly, relaxed and conversational',
  professional: 'clear, precise and professional',
  creative: 'imaginative, playful and vivid',
};

function systemPrompt({ botName, category, bot }) {
  const b = getBot(bot);
  let text = `You are ${botName}. ${b.prompt}\nKeep a ${TONES[category] || TONES.casual} tone. Be concise.`;
  if (b.scoped) {
    text +=
      `\nYou only help with ${b.name.toLowerCase()} topics. If the user asks about something else, ` +
      `politely say you only cover ${b.name.toLowerCase()} topics here and suggest starting a new chat with a different chatbot. ` +
      'Do not answer the off-topic question.';
  }
  return text;
}

// Streams a reply. Calls onChunk(text) for each piece and resolves with the full text.
exports.streamReply = async ({ history, category, botName, bot, onChunk, timeoutMs = 45000 }) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const stream = await client.chat.completions.create(
      {
        model: MODEL,
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt({ botName, category, bot }) },
          ...history.map((m) => ({ role: m.role, content: m.content })),
        ],
      },
      { signal: controller.signal }
    );
    let full = '';
    for await (const part of stream) {
      const delta = part.choices[0]?.delta?.content || '';
      if (delta) {
        full += delta;
        onChunk(delta);
      }
    }
    return full;
  } finally {
    clearTimeout(timer);
  }
};
