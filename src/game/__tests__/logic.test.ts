import { LETTERS } from '../data';
import {
  POINTS_SHARED,
  POINTS_UNIQUE,
  answerKey,
  computeRoundScores,
  createEmptyAnswers,
  evaluateCategory,
  normalizeWord,
  pickLetters,
} from '../logic';
import { AnswerMap, Player } from '../../types';

const players: Player[] = [
  { id: 'p1', name: 'Adam' },
  { id: 'p2', name: 'Bára' },
  { id: 'p3', name: 'Cyril' },
];

function answersOf(map: Record<string, Record<string, string>>): AnswerMap {
  return map;
}

describe('normalizeWord', () => {
  it('odstraní diakritiku, velikost písmen a přebytečné mezery', () => {
    expect(normalizeWord('  Kůň ')).toBe('kun');
    expect(normalizeWord('Český Krumlov')).toBe('cesky krumlov');
    expect(normalizeWord('ŘÍM!')).toBe('rim');
    expect(normalizeWord('Štěpán   Novák')).toBe('stepan novak');
  });

  it('prázdný nebo nesmyslný vstup vrátí prázdný řetězec', () => {
    expect(normalizeWord('')).toBe('');
    expect(normalizeWord('   ')).toBe('');
    expect(normalizeWord('!!!')).toBe('');
  });
});

describe('pickLetters', () => {
  it('vrátí zadaný počet různých písmen z abecedy', () => {
    const letters = pickLetters(5);
    expect(letters).toHaveLength(5);
    expect(new Set(letters).size).toBe(5);
    for (const letter of letters) {
      expect(LETTERS).toContain(letter);
    }
  });

  it('se stejnou náhodou vrátí stejná písmena', () => {
    const seeded = () => 0.42;
    expect(pickLetters(3, seeded)).toEqual(pickLetters(3, seeded));
  });
});

describe('evaluateCategory', () => {
  it('unikátní slovo = 10 b, stejné slovo = 5 b, prázdné = 0 b', () => {
    const answers = answersOf({
      p1: { mesto: 'Praha' },
      p2: { mesto: 'Brno' },
      p3: { mesto: 'praha' },
    });

    const results = evaluateCategory(players, 'mesto', answers, {});
    const byPlayer = Object.fromEntries(results.map((r) => [r.playerId, r]));

    expect(byPlayer.p1.status).toBe('shared');
    expect(byPlayer.p1.points).toBe(POINTS_SHARED);
    expect(byPlayer.p2.status).toBe('unique');
    expect(byPlayer.p2.points).toBe(POINTS_UNIQUE);
    expect(byPlayer.p3.status).toBe('shared');
    expect(byPlayer.p3.points).toBe(POINTS_SHARED);
  });

  it('velikost písmen a diakritika nerozhodují o duplicitě', () => {
    const answers = answersOf({
      p1: { zvire: 'Kůň' },
      p2: { zvire: 'kun' },
    });

    const results = evaluateCategory(players.slice(0, 2), 'zvire', answers, {});
    expect(results.map((r) => r.status)).toEqual(['shared', 'shared']);
  });

  it('prázdná odpověď má 0 bodů a status empty', () => {
    const answers = createEmptyAnswers(players);
    answers.p1.mesto = 'Praha';

    const results = evaluateCategory(players, 'mesto', answers, {});
    const byPlayer = Object.fromEntries(results.map((r) => [r.playerId, r]));

    expect(byPlayer.p1.points).toBe(POINTS_UNIQUE);
    expect(byPlayer.p2.status).toBe('empty');
    expect(byPlayer.p2.points).toBe(0);
    expect(byPlayer.p3.points).toBe(0);
  });

  it('ručně označená odpověď má 0 bodů a z duplicity udělá unikát', () => {
    const answers = answersOf({
      p1: { mesto: 'Praha' },
      p2: { mesto: 'Praha' },
    });
    const invalidKeys = { [answerKey('p1', 'mesto')]: true };

    const results = evaluateCategory(players.slice(0, 2), 'mesto', answers, invalidKeys);
    const byPlayer = Object.fromEntries(results.map((r) => [r.playerId, r]));

    expect(byPlayer.p1.status).toBe('invalid');
    expect(byPlayer.p1.points).toBe(0);
    expect(byPlayer.p2.status).toBe('unique');
    expect(byPlayer.p2.points).toBe(POINTS_UNIQUE);
  });
});

describe('computeRoundScores', () => {
  it('sečte body ze všech kategorií pro každého hráče', () => {
    const answers = answersOf({
      p1: { mesto: 'Praha', zvire: 'Pes' },
      p2: { mesto: 'Plzeň', zvire: 'pes' },
      p3: { mesto: '', zvire: '' },
    });

    const scores = computeRoundScores(players, ['mesto', 'zvire'], answers, {});

    expect(scores.p1).toBe(POINTS_UNIQUE + POINTS_SHARED);
    expect(scores.p2).toBe(POINTS_UNIQUE + POINTS_SHARED);
    expect(scores.p3).toBe(0);
  });

  it('všechny hráče inicializuje na nulu', () => {
    const scores = computeRoundScores(players, ['mesto'], createEmptyAnswers(players), {});
    expect(scores).toEqual({ p1: 0, p2: 0, p3: 0 });
  });
});
