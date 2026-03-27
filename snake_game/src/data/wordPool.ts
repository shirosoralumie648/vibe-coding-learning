const WORD_POOL = [
  '树',
  'moon',
  '风',
  'river',
  '夜',
  'dream',
  '桂花',
  'stardust',
  '晨光',
  'forest',
  '雾',
  'memory',
  '潮汐',
  'echo',
  '秋',
  'lantern',
  '雪',
  'mirror',
  '旅人',
  'garden',
  '云',
  'thunder',
  '山',
  'whisper',
];

export function pickWord(random = Math.random): string {
  const index = Math.floor(random() * WORD_POOL.length);
  return WORD_POOL[index] ?? WORD_POOL[0];
}
