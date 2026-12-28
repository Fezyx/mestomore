import { useCallback, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CATEGORY_CATALOG } from './src/game/data';
import {
  answerKey,
  computeRoundScores,
  createEmptyAnswers,
  evaluateCategory,
  pickLetters,
} from './src/game/logic';
import { HandoverScreen } from './src/screens/HandoverScreen';
import { RoundIntroScreen } from './src/screens/RoundIntroScreen';
import { ScoreboardScreen } from './src/screens/ScoreboardScreen';
import { ScoringScreen } from './src/screens/ScoringScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { TurnScreen } from './src/screens/TurnScreen';
import { GameConfig, RoundRecord } from './src/types';

type Phase = 'setup' | 'roundIntro' | 'handover' | 'turn' | 'scoring' | 'scoreboard';

type Game = GameConfig & { letters: string[] };

export default function App() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [game, setGame] = useState<Game | null>(null);
  const [round, setRound] = useState<RoundRecord | null>(null);
  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [previousTimeUp, setPreviousTimeUp] = useState(false);
  const [lastConfig, setLastConfig] = useState<GameConfig | undefined>(undefined);

  const categories = useMemo(() => {
    if (!game) return [];
    return CATEGORY_CATALOG.filter((category) => game.categoryIds.includes(category.id));
  }, [game]);

  const seedRound = useCallback((index: number, source: Game) => {
    setRound({
      index,
      letter: source.letters[index],
      answers: createEmptyAnswers(source.players),
      invalidKeys: {},
      scores: {},
    });
  }, []);

  const startGame = useCallback(
    (config: GameConfig) => {
      const prepared: Game = { ...config, letters: pickLetters(config.totalRounds) };
      setGame(prepared);
      setHistory([]);
      setLastConfig(config);
      setPreviousTimeUp(false);
      setPlayerIndex(0);
      setCategoryIndex(0);
      seedRound(0, prepared);
      setPhase('roundIntro');
    },
    [seedRound],
  );

  const handleIntroContinue = useCallback(() => {
    setPlayerIndex(0);
    setPreviousTimeUp(false);
    setPhase('handover');
  }, []);

  const handleHandoverReady = useCallback(() => {
    setPhase('turn');
  }, []);

  const finishTurn = useCallback(
    (expired: boolean) => {
      if (!game) return;
      if (playerIndex + 1 < game.players.length) {
        setPlayerIndex(playerIndex + 1);
        setPreviousTimeUp(expired);
        setPhase('handover');
      } else {
        setCategoryIndex(0);
        setPreviousTimeUp(false);
        setPhase('scoring');
      }
    },
    [game, playerIndex],
  );

  const handleDone = useCallback(() => finishTurn(false), [finishTurn]);
  const handleTimeUp = useCallback(() => finishTurn(true), [finishTurn]);

  const setAnswer = useCallback(
    (categoryId: string, value: string) => {
      if (!game) return;
      const playerId = game.players[playerIndex]?.id;
      if (!playerId) return;
      setRound((prev) =>
        prev
          ? {
              ...prev,
              answers: {
                ...prev.answers,
                [playerId]: { ...(prev.answers[playerId] ?? {}), [categoryId]: value },
              },
            }
          : prev,
      );
    },
    [game, playerIndex],
  );

  const toggleInvalid = useCallback((playerId: string, categoryId: string) => {
    const key = answerKey(playerId, categoryId);
    setRound((prev) =>
      prev
        ? {
            ...prev,
            invalidKeys: { ...prev.invalidKeys, [key]: !prev.invalidKeys[key] },
          }
        : prev,
    );
  }, []);

  const currentCategory = categories[categoryIndex];

  const results = useMemo(() => {
    if (!game || !round || !currentCategory) return [];
    return evaluateCategory(game.players, currentCategory.id, round.answers, round.invalidKeys);
  }, [game, round, currentCategory]);

  const handleNextCategory = useCallback(() => {
    setCategoryIndex((prev) => Math.min(prev + 1, Math.max(0, categories.length - 1)));
  }, [categories.length]);

  const handleBackCategory = useCallback(() => {
    setCategoryIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const finishScoring = useCallback(() => {
    if (!game || !round) return;
    const scores = computeRoundScores(
      game.players,
      categories.map((category) => category.id),
      round.answers,
      round.invalidKeys,
    );
    const record: RoundRecord = { ...round, scores };
    setRound(record);
    setHistory((prev) => {
      const withoutCurrent = prev.filter((item) => item.index !== record.index);
      return [...withoutCurrent, record].sort((a, b) => a.index - b.index);
    });
    setPhase('scoreboard');
  }, [game, round, categories]);

  const handleNextRound = useCallback(() => {
    if (!game) return;
    const nextIndex = history.length;
    if (nextIndex >= game.totalRounds) return;
    setPlayerIndex(0);
    setCategoryIndex(0);
    setPreviousTimeUp(false);
    seedRound(nextIndex, game);
    setPhase('roundIntro');
  }, [game, history.length, seedRound]);

  const totals = useMemo(() => {
    const result: Record<string, number> = {};
    if (!game) return result;
    for (const player of game.players) result[player.id] = 0;
    for (const record of history) {
      for (const player of game.players) {
        result[player.id] += record.scores[player.id] ?? 0;
      }
    }
    return result;
  }, [game, history]);

  const backToSetup = useCallback(() => {
    setGame(null);
    setRound(null);
    setHistory([]);
    setPhase('setup');
  }, []);

  const renderScreen = () => {
    if (phase === 'setup' || !game) {
      return <SetupScreen initialConfig={lastConfig} onStart={startGame} />;
    }

    const roundNumber = (round?.index ?? 0) + 1;

    if (phase === 'roundIntro' && round) {
      return (
        <RoundIntroScreen
          key={round.index}
          roundNumber={roundNumber}
          totalRounds={game.totalRounds}
          letter={round.letter}
          onContinue={handleIntroContinue}
        />
      );
    }

    if (phase === 'handover' && round) {
      const player = game.players[playerIndex];
      return (
        <HandoverScreen
          playerName={player.name}
          letter={round.letter}
          roundNumber={roundNumber}
          totalRounds={game.totalRounds}
          previousTimeUp={previousTimeUp}
          onReady={handleHandoverReady}
        />
      );
    }

    if (phase === 'turn' && round) {
      const player = game.players[playerIndex];
      return (
        <TurnScreen
          key={player.id}
          playerName={player.name}
          letter={round.letter}
          roundNumber={roundNumber}
          totalRounds={game.totalRounds}
          categories={categories}
          answers={round.answers[player.id] ?? {}}
          seconds={game.roundSeconds}
          onChangeAnswer={setAnswer}
          onDone={handleDone}
          onTimeUp={handleTimeUp}
        />
      );
    }

    if (phase === 'scoring' && round && currentCategory) {
      const isLastCategory = categoryIndex === categories.length - 1;
      return (
        <ScoringScreen
          category={currentCategory}
          categoryIndex={categoryIndex}
          categoryCount={categories.length}
          letter={round.letter}
          roundNumber={roundNumber}
          results={results}
          onToggle={(playerId) => toggleInvalid(playerId, currentCategory.id)}
          onNext={isLastCategory ? finishScoring : handleNextCategory}
          onBack={handleBackCategory}
        />
      );
    }

    if (phase === 'scoreboard' && round) {
      const isFinal = history.length >= game.totalRounds;
      return (
        <ScoreboardScreen
          players={game.players}
          totals={totals}
          roundScores={round.scores}
          roundNumber={roundNumber}
          totalRounds={game.totalRounds}
          isFinal={isFinal}
          onNextRound={handleNextRound}
          onPlayAgain={() => {
            if (lastConfig) startGame(lastConfig);
          }}
          onNewSetup={backToSetup}
        />
      );
    }

    return <SetupScreen initialConfig={lastConfig} onStart={startGame} />;
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {renderScreen()}
    </SafeAreaProvider>
  );
}
