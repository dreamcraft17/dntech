import { blogImageRequest, openAIImageModel } from '../../services/GeminiContentService';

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

describe('blogImageRequest', () => {
  const env = { ...process.env };

  beforeEach(() => {
    delete process.env.OPENAI_IMAGE_MODEL;
    delete process.env.OPENAI_IMAGE_SIZE;
    delete process.env.GEMINI_IMAGE_MODEL;
    process.env.OPENAI_BASE_URL = 'https://openrouter.ai/api/v1';
  });

  afterAll(() => {
    process.env = env;
  });

  it('sends pixels for GPT', () => {
    expect(blogImageRequest('openai', 'sk-test')).toEqual({ model: 'openai/gpt-image-2', size: '1536x1024' });
  });

  it('sends a 3:2 ratio for Gemini', () => {
    expect(blogImageRequest('gemini', 'sk-test')).toEqual({
      model: 'google/gemini-3.1-flash-image',
      resolution: '1K',
      aspect_ratio: '3:2',
    });
  });

  it('uses the configured Gemini image model', () => {
    process.env.GEMINI_IMAGE_MODEL = 'google/gemini-3-pro-image';
    expect(blogImageRequest('gemini', 'sk-test')).toMatchObject({ model: 'google/gemini-3-pro-image' });
  });

  it('rejects Gemini when the base URL is not OpenRouter', () => {
    process.env.OPENAI_BASE_URL = 'https://api.openai.com/v1';
    expect(() => blogImageRequest('gemini', 'sk-test')).toThrow('OpenRouter');
  });
});
