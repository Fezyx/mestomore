import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Screen } from './src/components/Screen';
import { TabBar } from './src/components/TabBar';
import { DEFAULT_SHEET_OPTIONS } from './src/game/data';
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

  const handleDraw = useCallback((letter: string) => {
    setDrawn((prev) => (prev.includes(letter) ? prev : [...prev, letter]));
  }, []);

  const handleReset = useCallback(() => {
    setDrawn([]);
    setSelectedLetter(null);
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
          {tab === 'papiry' ? <PapersScreen options={options} onChange={setOptions} /> : null}
          {tab === 'losovani' ? (
            <DrawScreen
              drawn={drawn}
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
