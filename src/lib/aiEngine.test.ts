import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSystemPrompt,
  filterHistoryForProvider,
  normalizeOpenAIBaseUrl,
  parseGeminiSsePayload,
  parseOllamaNdjsonLine,
  parseOpenAISsePayload,
} from './aiEngine.ts';
import { ChatMessage, MemoryItem } from '../types/ai.ts';

test('normalizeOpenAIBaseUrl strips trailing slash and endpoint suffixes', () => {
  assert.equal(normalizeOpenAIBaseUrl('https://api.openai.com/v1/'), 'https://api.openai.com/v1');
  assert.equal(
    normalizeOpenAIBaseUrl('https://api.groq.com/openai/v1/chat/completions'),
    'https://api.groq.com/openai/v1'
  );
  assert.equal(
    normalizeOpenAIBaseUrl('https://openrouter.ai/api/v1/models/'),
    'https://openrouter.ai/api/v1'
  );
});

test('parseOpenAISsePayload parses deltas and ignores [DONE]', () => {
  assert.equal(parseOpenAISsePayload('[DONE]'), '');
  assert.equal(
    parseOpenAISsePayload(JSON.stringify({ choices: [{ delta: { content: 'Hello ' } }] })),
    'Hello '
  );
  assert.throws(
    () => parseOpenAISsePayload(JSON.stringify({ error: { message: 'Invalid key' } })),
    /Invalid key/
  );
});

test('parseGeminiSsePayload parses candidate text parts and surfaces API errors', () => {
  assert.equal(
    parseGeminiSsePayload(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: 'Chest ' }, { text: 'CT' }] } }],
      })
    ),
    'Chest CT'
  );
  assert.throws(
    () => parseGeminiSsePayload(JSON.stringify({ error: { message: 'API key not valid' } })),
    /API key not valid/
  );
});

test('parseOllamaNdjsonLine parses message content and surfaces errors', () => {
  assert.equal(parseOllamaNdjsonLine(''), '');
  assert.equal(
    parseOllamaNdjsonLine(JSON.stringify({ message: { content: 'Local ' }, done: false })),
    'Local '
  );
  assert.throws(
    () => parseOllamaNdjsonLine(JSON.stringify({ error: 'model not found' })),
    /model not found/
  );
});

test('filterHistoryForProvider removes preview/error messages and enforces alternating turns', () => {
  const history: ChatMessage[] = [
    { id: '1', role: 'assistant', content: 'stray greeting', createdAt: 1 },
    { id: '2', role: 'user', content: 'hi', createdAt: 2 },
    { id: '3', role: 'assistant', content: 'demo echo', createdAt: 3, isPreview: true },
    { id: '4', role: 'user', content: 'real question', createdAt: 4 },
    { id: '5', role: 'assistant', content: '', createdAt: 5, error: 'HTTP 401' },
    { id: '6', role: 'user', content: 'follow up', createdAt: 6 },
  ];
  const filtered = filterHistoryForProvider(history);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].content, 'follow up');
});

test('buildSystemPrompt includes mode instructions and active Chitta-Store memories only', () => {
  const memories: MemoryItem[] = [
    { id: 'm1', title: 'Role', content: 'Radiologist', enabled: true, createdAt: 1, updatedAt: 1 },
    { id: 'm2', title: 'Disabled', content: 'Skip me', enabled: false, createdAt: 1, updatedAt: 1 },
  ];
  const prompt = buildSystemPrompt('Base prompt.', 'buddhi', memories);
  assert.match(prompt, /Base prompt\./);
  assert.match(prompt, /Buddhi-Gate/);
  assert.match(prompt, /Role: Radiologist/);
  assert.doesNotMatch(prompt, /Skip me/);
});
