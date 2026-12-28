import { LETTERS } from '../data';
import { drawNextLetter, drawProgress, remainingLetters } from '../letters';

describe('remainingLetters', () => {
  it('bez vylosovaných písmen vrátí celou abecedu', () => {
    expect(remainingLetters([])).toEqual(LETTERS);
  });

  it('vyřadí vylosovaná písmena', () => {
    const pool = remainingLetters(['A', 'M', 'Ž']);
    expect(pool).not.toContain('A');
    expect(pool).not.toContain('M');
    expect(pool).not.toContain('Ž');
    expect(pool).toHaveLength(LETTERS.length - 3);
  });
});

describe('drawNextLetter', () => {
  it('vrací písmeno ze zbývajících', () => {
    const drawn = ['A', 'B'];
    const letter = drawNextLetter(drawn, () => 0);
    expect(letter).toBe('C');
    expect(drawn).not.toContain(letter);
  });

  it('respektuje krajní hodnoty random()', () => {
    expect(drawNextLetter([], () => 0)).toBe(LETTERS[0]);
    expect(drawNextLetter([], () => 0.999999)).toBe(LETTERS[LETTERS.length - 1]);
  });

  it('po vylosování všech písmen vrací null', () => {
    expect(drawNextLetter(LETTERS)).toBeNull();
  });

  it('vylosovaná písmena se nikdy neopakují', () => {
    const drawn: string[] = [];
    for (let i = 0; i < LETTERS.length; i += 1) {
      const letter = drawNextLetter(drawn);
      expect(letter).not.toBeNull();
      expect(drawn).not.toContain(letter);
      drawn.push(letter as string);
    }
    expect(new Set(drawn).size).toBe(LETTERS.length);
    expect(drawNextLetter(drawn)).toBeNull();
  });
});

describe('drawProgress', () => {
  it('počítá vylosovaná a zbývající písmena', () => {
    expect(drawProgress([])).toEqual({ drawn: 0, remaining: LETTERS.length });
    expect(drawProgress(['A', 'E'])).toEqual({ drawn: 2, remaining: LETTERS.length - 2 });
    expect(drawProgress(LETTERS)).toEqual({ drawn: LETTERS.length, remaining: 0 });
  });
});
