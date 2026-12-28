import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { QrCode } from '../components/QrCode';
import { SHARE_URL } from '../game/share';
import { colors, radius, space, text } from '../theme';

const SHARE_MESSAGE = `Město, jméno, zvíře, věc – papíry na hru, losovačka a nápověda slov: ${SHARE_URL}`;

/** Událost prohlížeče, kterou se spouští instalace PWA na plochu (jen web). */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

/** Na webu zkopíruje text do schránky; vrací false, když to prohlížeč nedovolí. */
async function copyToClipboard(value: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function HintRow({ emoji, title, hint }: { emoji: string; title: string; hint: string }) {
  return (
    <View style={styles.hintRow}>
      <Text style={styles.hintEmoji}>{emoji}</Text>
      <View style={styles.hintLabels}>
        <Text style={styles.hintTitle}>{title}</Text>
        <Text style={text.small}>{hint}</Text>
      </View>
    </View>
  );
}

export function ShareScreen() {
  const [copied, setCopied] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
  const isWeb = Platform.OS === 'web';

  // Na webu zachytíme "beforeinstallprompt", abychom instalaci spustili tlačítkem
  // (nemusí se hledat "Přidat na plochu" v nabídce prohlížeče).
  useEffect(() => {
    if (!isWeb) return;
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredPrompt.current = event as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    const onInstalled = () => {
      deferredPrompt.current = null;
      setCanInstall(false);
      setInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [isWeb]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const installApp = useCallback(async () => {
    const prompt = deferredPrompt.current;
    if (!prompt) return;
    deferredPrompt.current = null;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setCanInstall(false);
    if (choice.outcome === 'accepted') setInstalled(true);
  }, []);

  const shareLink = useCallback(async () => {
    if (isWeb) {
      const ok = await copyToClipboard(SHARE_URL);
      if (!ok) {
        // Alert.alert je na webu prázdná funkce, proto se ptáme prohlížeče.
        window.alert(`Odkaz se nepovedlo zkopírovat. Zkopíruj si ho ručně:\n${SHARE_URL}`);
        return;
      }
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
      return;
    }
    try {
      await Share.share({ message: SHARE_MESSAGE });
    } catch {
      // uživatel systémové sdílení zavřel – není co řešit
    }
  }, [isWeb]);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>📱 🔗</Text>
        <Text style={text.h1}>Sdílet hru</Text>
        <Text style={styles.heroSub}>
          Naskenuj QR kód foťákem – otevře se appka v prohlížeči. Kdo ji má v telefonu, může QR
          kód ukázat ostatním u stolu.
        </Text>
      </View>

      <View style={styles.qrCard}>
        <QrCode value={SHARE_URL} />
        <Text style={styles.url} selectable>
          {SHARE_URL}
        </Text>
      </View>

      <Button
        label={copied ? 'Zkopírováno!' : isWeb ? 'Kopírovat odkaz' : 'Sdílet odkaz'}
        emoji={copied ? '✅' : '🔗'}
        onPress={shareLink}
      />

      {isWeb ? (
        <View style={styles.section}>
          <Text style={text.label}>Stáhnout hru do telefonu</Text>
          {installed ? (
            <View style={styles.card}>
              <Text style={styles.installedText}>✅ Aplikace je nainstalovaná na ploše.</Text>
            </View>
          ) : canInstall ? (
            <Button label="Nainstalovat jako aplikaci" emoji="📲" onPress={installApp} />
          ) : (
            <View style={styles.card}>
              <Text style={styles.installHint}>
                Prohlížeč instalaci zatím nenabízí. Použij návod níže – na Androidu (Chrome) ⋮ →
                „Přidat na plochu“, na iPhonu (Safari) Sdílet → „Přidat na plochu“.
              </Text>
            </View>
          )}
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={text.label}>Dostat appku na plochu telefonu</Text>
        <View style={styles.card}>
          <HintRow
            emoji="🤖"
            title="Android (Chrome)"
            hint="⋮ vpravo nahoře → „Přidat na plochu“ (případně „Instalovat aplikaci“)"
          />
          <View style={styles.divider} />
          <HintRow
            emoji="🍏"
            title="iPhone (Safari)"
            hint="Sdílet (čtverec se šipkou) → „Přidat na plochu“"
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space(5),
    paddingBottom: space(6),
    gap: space(5),
  },
  hero: {
    alignItems: 'center',
    gap: space(2),
    paddingTop: space(2),
  },
  heroEmoji: {
    fontSize: 22,
    letterSpacing: 4,
  },
  heroSub: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: space(2),
  },
  qrCard: {
    alignItems: 'center',
    gap: space(3),
    padding: space(4),
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
  },
  url: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.inkSoft,
    textAlign: 'center',
  },
  installedText: {
    ...text.body,
    fontWeight: '700',
    padding: space(4),
    textAlign: 'center',
  },
  installHint: {
    ...text.small,
    padding: space(4),
    lineHeight: 20,
  },
  section: {
    gap: space(2.5),
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: space(4),
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3.5),
  },
  hintEmoji: {
    fontSize: 24,
  },
  hintLabels: {
    flex: 1,
    gap: 2,
  },
  hintTitle: {
    ...text.body,
    fontWeight: '700',
  },
});
