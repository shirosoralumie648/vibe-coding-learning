// @vitest-environment node
import {
  buildImagePrompt,
  buildLinePrompt,
  shouldGenerateImage,
} from './generationService';

describe('generationService rules', () => {
  it('generates image every 3rd eaten word', () => {
    expect(shouldGenerateImage(1)).toBe(false);
    expect(shouldGenerateImage(2)).toBe(false);
    expect(shouldGenerateImage(3)).toBe(true);
    expect(shouldGenerateImage(6)).toBe(true);
  });

  it('builds mixed-language poem prompt with theme context', () => {
    const prompt = buildLinePrompt({
      theme: '秋天的回忆',
      currentWord: 'moon',
      recentWords: ['树', 'wind'],
    });

    expect(prompt).toContain('秋天的回忆');
    expect(prompt).toContain('moon');
    expect(prompt).toContain('树');
    expect(prompt).toContain('mixed Chinese and English');
  });

  it('builds image prompt from recent words', () => {
    const prompt = buildImagePrompt({
      theme: 'Sci-Fi',
      recentWords: ['夜', 'dream', 'river'],
    });

    expect(prompt).toContain('Sci-Fi');
    expect(prompt).toContain('夜');
    expect(prompt).toContain('dream');
    expect(prompt).toContain('river');
  });
});
