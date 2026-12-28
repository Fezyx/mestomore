import { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from './src/components/Screen';
import { TabBar } from './src/components/TabBar';
import { DEFAULT_SHEET_OPTIONS } from './src/game/data';
import { loadPersistedState, savePersistedState } from './src/game/storage';
import { DrawScreen } from './src/screens/DrawScreen';
import { DrawnScreen } from './src/screens/DrawnScreen';
import { PapersScreen } from './src/screens/PapersScreen';
import { ShareScreen } from './src/screens/ShareScreen';
import { SheetOptions, TabKey } from './src/types';

export default function App() {
  const [tab, setTab] = useState<TabKey>('losovani');
  const [options, setOptions] = useState<SheetOptions>(DEFAULT_SHEET_OPTIONS);
  const [drawn, setDrawn] = useState<string[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Po startu obnovíme uložený stav (vybrané kategorie, vylosovaná písmena, záložka).
  useEffect(() => {
    let cancelled = false;
    loadPersistedState()
      .then((saved) => {
        if (cancelled || !saved) return;
        setDrawn(saved.drawn);
        // Bez rozehrané hry (žádná vylosovaná písmena) nevracíme staré kategorie – začíná se na prázdnu.
        setOptions(saved.drawn.length > 0 ? saved.options : { ...saved.options, categoryIds: [] });
        setTab(saved.tab);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Každou změnu uložíme, aby se stav neztratil při zavření / obnovení stránky.
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState({ options, drawn, tab });
  }, [hydrated, options, drawn, tab]);

  const handleDraw = useCallback((letter: string) => {
    setDrawn((prev) => (prev.includes(letter) ? prev : [...prev, letter]));
  }, []);

  const handleReset = useCallback(() => {
    setDrawn([]);
    setSelectedLetter(null);
    setOptions((prev) => ({ ...prev, categoryIds: [] }));
  }, []);

  /** Z obrazení písmen / losování rovnou na slova daného písmene. */
  const openLetter = useCallback((letter: string) => {
    setSelectedLetter(letter);
    setTab('vylosovana');
  }, []);

  const handleChangeTab = useCallback((next: TabKey) => {
    setTab(next);
    setSelectedLetter(null);
  }, []);

  const goDraw = useCallback(() => setTab('losovani'), []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Screen>
        <View style={styles.body}>
          {tab === 'papiry' ? <PapersScreen options={options} onChange={setOptions} onRestart={handleReset} /> : null}
          {tab === 'losovani' ? (
            <DrawScreen
              drawn={drawn}
              categoryIds={options.categoryIds}
              onDraw={handleDraw}
              onReset={handleReset}
              onOpenLetter={openLetter}
            />
          ) : null}
          {tab === 'vylosovana' ? (
            <DrawnScreen
              drawn={drawn}
              categoryIds={options.categoryIds}
              selectedLetter={selectedLetter}
              onSelectLetter={setSelectedLetter}
              onGoDraw={goDraw}
            />
          ) : null}
          {tab === 'sdilet' ? <ShareScreen /> : null}
        </View>
        <TabBar active={tab} onChange={handleChangeTab} drawnCount={drawn.length} />
      </Screen>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
});
