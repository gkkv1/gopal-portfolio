import { env } from '../../config/env';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export interface AIProvider { complete(system: string, messages: ChatMessage[]): Promise<string> }

class OpenRouterProvider implements AIProvider {
  async complete(system: string, messages: ChatMessage[]) {
    if (!env.OPENROUTER_API_KEY) throw new Error('AI provider is not configured');
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST', signal: AbortSignal.timeout(env.AI_TIMEOUT_MS),
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json', 'HTTP-Referer': env.CLIENT_ORIGIN, 'X-Title': 'Portfolio Assistant' },
      body: JSON.stringify({ model: env.AI_MODEL, messages: [{ role: 'system', content: system }, ...messages], max_tokens: env.AI_MAX_OUTPUT_TOKENS, temperature: 0.2 }),
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('AI provider returned an empty response');
    return answer.trim().slice(0, 5000);
  }
}

class GeminiProvider implements AIProvider {
  async complete(system: string, messages: ChatMessage[]) {
    if (!env.GEMINI_API_KEY) throw new Error('AI provider is not configured');
    const model = env.AI_MODEL || 'gemini-2.0-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
      method: 'POST', signal: AbortSignal.timeout(env.AI_TIMEOUT_MS), headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: messages.map((item) => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }] })), generationConfig: { maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS, temperature: 0.2 } }),
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const answer = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');
    if (!answer?.trim()) throw new Error('AI provider returned an empty response');
    return answer.trim().slice(0, 5000);
  }
}

export function getAIProvider(): AIProvider | null {
  const allowedModels = env.AI_MODEL_ALLOWLIST.split(',').map((item) => item.trim()).filter(Boolean);
  const modelAllowed = !allowedModels.length || allowedModels.includes(env.AI_MODEL);
  if (env.AI_PROVIDER === 'openrouter' && env.OPENROUTER_API_KEY && env.AI_MODEL && modelAllowed) return new OpenRouterProvider();
  if (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY && modelAllowed) return new GeminiProvider();
  return null;
}