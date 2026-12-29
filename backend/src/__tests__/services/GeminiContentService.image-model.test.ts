import { openAIImageModel } from '../../services/GeminiContentService';

describe('openAIImageModel', () => {
  const { OPENAI_IMAGE_MODEL, OPENAI_BASE_URL } = process.env;

  beforeEach(() => {
    delete process.env.OPENAI_IMAGE_MODEL;
    delete process.env.OPENAI_BASE_URL;
  });

  afterAll(() => {
    if (OPENAI_IMAGE_MODEL !== undefined) process.env.OPENAI_IMAGE_MODEL = OPENAI_IMAGE_MODEL;
    if (OPENAI_BASE_URL !== undefined) process.env.OPENAI_BASE_URL = OPENAI_BASE_URL;
  });

  it('uses the OpenAI model name when calling OpenAI directly', () => {
    expect(openAIImageModel('sk-test')).toBe('gpt-image-1');
  });

  it('uses a model OpenRouter still serves when the base URL is OpenRouter', () => {
    process.env.OPENAI_BASE_URL = 'https://openrouter.ai/api/v1';
    expect(openAIImageModel('sk-test')).toBe('openai/gpt-image-2');
  });

  it('keeps an explicitly configured model', () => {
    process.env.OPENAI_BASE_URL = 'https://openrouter.ai/api/v1';
    process.env.OPENAI_IMAGE_MODEL = 'openai/gpt-image-2.6-flare';
    expect(openAIImageModel('sk-test')).toBe('openai/gpt-image-2.6-flare');
  });
});
