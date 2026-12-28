export type Player = {
  id: string;
  name: string;
};

export type Category = {
  id: string;
  label: string;
  emoji: string;
};

/** playerId -> categoryId -> text */
export type AnswerMap = Record<string, Record<string, string>>;

export type AnswerStatus = 'empty' | 'invalid' | 'unique' | 'shared';

export type CategoryResult = {
  playerId: string;
  playerName: string;
  text: string;
  status: AnswerStatus;
  points: number;
};

export type RoundRecord = {
  index: number;
  letter: string;
  answers: AnswerMap;
  invalidKeys: Record<string, boolean>;
  scores: Record<string, number>;
};

export type GameConfig = {
  players: Player[];
  categoryIds: string[];
  roundSeconds: number;
  totalRounds: number;
};
