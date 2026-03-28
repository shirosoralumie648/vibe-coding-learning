// @vitest-environment node
import {
  buildImagePrompt,
  buildLinePrompt,
  buildMoodPromptHint,
} from './generationService';

describe('mood prompt hints', () => {
  it('builds explicit hint for night mood', () => {
    expect(buildMoodPromptHint('night')).toContain('Moonlit night atmosphere');
  });

  it('injects mood style into line prompt', () => {
    const prompt = buildLinePrompt({
      theme: '秋天的回忆',
      currentWord: '风',
      recentWords: ['夜', 'river'],
      mood: 'storm',
    });

    expect(prompt).toContain('Mood style:');
    expect(prompt).toContain('Electric storm atmosphere');
  });

  it('injects mood style into image prompt', () => {
    const prompt = buildImagePrompt({
      theme: '童话',
      recentWords: ['梦', 'forest', 'light'],
      mood: 'dream',
    });

    expect(prompt).toContain('Mood style:');
    expect(prompt).toContain('Surreal dream atmosphere');
  });

  it('omits mood style when no mood is active', () => {
    const linePrompt = buildLinePrompt({
      theme: 'Sci-Fi',
      currentWord: 'star',
      recentWords: ['metal', 'orbit'],
    });

    const imagePrompt = buildImagePrompt({
      theme: 'Sci-Fi',
      recentWords: ['metal', 'orbit', 'signal'],
    });

    expect(linePrompt).not.toContain('Mood style:');
    expect(imagePrompt).not.toContain('Mood style:');
  });
});
