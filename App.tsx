import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import {
  CATEGORIES,
  CategoryId,
  Key,
  applyKey,
  convert,
  formatInput,
  formatNumber,
  getCategory,
} from './src/units';

const STORAGE_KEY = 'omregn/state/v1';
const ACCENT = '#C8F25A';

type Saved = {
  cat: CategoryId;
  base: Record<CategoryId, string>;
  input: string;
};

const DEFAULT_STATE: Saved = {
  cat: 'len',
  base: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaultUnit])) as Record<CategoryId, string>,
  input: '25',
};

const THEMES = {
  dark: {
    bg: '#101828', panel: '#0B1220', surface: '#1D2939', surfaceStrong: '#344054',
    text: '#F4F2EC', muted: '#98A2B3', pillText: '#D0D5DD', pillActiveBg: '#F4F2EC', pillActiveText: '#101828',
    displayValue: ACCENT,
  },
  light: {
    bg: '#F4F2EC', panel: '#101828', surface: '#1D2939', surfaceStrong: '#344054',
    text: '#101828', muted: '#475467', pillText: '#344054', pillActiveBg: '#101828', pillActiveText: '#F4F2EC',
    displayValue: ACCENT,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <Converter />
    </SafeAreaProvider>
  );
}

function Converter() {
  const scheme = useColorScheme();
  const t = scheme === 'light' ? THEMES.light : THEMES.dark;
  const [state, setState] = useState<Saved>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // Åpne med siste tall, kategori og enhet.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<Saved>;
        setState((s) => ({
          cat: saved.cat && CATEGORIES.some((c) => c.id === saved.cat) ? saved.cat : s.cat,
          base: { ...s.base, ...(saved.base ?? {}) },
          input: typeof saved.input === 'string' ? saved.input : s.input,
        }));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const category = getCategory(state.cat);
  const baseUnit = category.units.find((u) => u.id === state.base[state.cat]) ?? category.units[0];
  const value = parseFloat(state.input) || 0;

  const rows = useMemo(
    () =>
      category.units.map((u) => ({
        ...u,
        value: formatNumber(convert(category.id, value, baseUnit.id, u.id)),
        selected: u.id === baseUnit.id,
      })),
    [category, baseUnit.id, value],
  );

  const press = (key: Key) => {
    Haptics.selectionAsync().catch(() => {});
    setState((s) => ({ ...s, input: applyKey(s.input, key) }));
  };

  const pickCategory = (id: CategoryId) => {
    Haptics.selectionAsync().catch(() => {});
    setState((s) => ({ ...s, cat: id }));
  };

  // Tallet blir stående; det gjelder nå den nye enheten.
  const pickUnit = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setState((s) => ({ ...s, base: { ...s.base, [s.cat]: id } }));
  };

  const copyValue = async (id: string, text: string) => {
    await Clipboard.setStringAsync(text.replace(/ /g, ' ').replace('−', '-'));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1200);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />

      <View style={styles.header}>
        <Text style={[styles.title, { color: t.text }]}>Omregn</Text>
        <Text style={[styles.hint, { color: t.muted }]}>Trykk en enhet for å regne fra den</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pills}
        style={styles.pillsScroll}
      >
        {CATEGORIES.map((c) => {
          const active = c.id === state.cat;
          return (
            <Pressable
              key={c.id}
              onPress={() => pickCategory(c.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.pill, { backgroundColor: active ? t.pillActiveBg : scheme === 'light' ? '#E4E2DA' : t.surface }]}
            >
              <Text style={[styles.pillText, { color: active ? t.pillActiveText : t.pillText }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        key={state.cat}
        data={rows}
        keyExtractor={(r) => r.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => pickUnit(item.id)}
            onLongPress={() => copyValue(item.id, item.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: item.selected }}
            accessibilityHint="Trykk for å regne fra denne enheten. Hold inne for å kopiere."
            style={({ pressed }) => [
              styles.row,
              item.selected && { backgroundColor: ACCENT },
              !item.selected && pressed && { backgroundColor: scheme === 'light' ? '#E4E2DA' : t.surface },
            ]}
          >
            <View style={styles.rowLeft}>
              <Text style={[styles.unitName, { color: item.selected ? '#101828' : t.text }]}>{item.name}</Text>
              <Text style={[styles.unitSym, { color: item.selected ? '#344054' : t.muted }]}>
                {copied === item.id ? 'Kopiert' : item.symbol}
              </Text>
            </View>
            <Text
              style={[styles.unitValue, { color: item.selected ? '#101828' : t.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {item.value}
            </Text>
          </Pressable>
        )}
      />

      <SafeAreaView edges={['bottom']} style={[styles.panel, { backgroundColor: t.panel }]}>
        <View style={styles.display}>
          <Text style={styles.displayLabel}>{baseUnit.name}</Text>
          <View style={styles.displayRight}>
            <Text style={[styles.displayValue, { color: t.displayValue }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatInput(state.input)}
            </Text>
            <Text style={styles.displaySym}>{baseUnit.symbol}</Text>
          </View>
        </View>

        <View style={styles.keypad}>
          <View style={styles.keyCols}>
            {[
              ['7', '8', '9'],
              ['4', '5', '6'],
              ['1', '2', '3'],
              ['.', '0', 'back'],
            ].map((row, i) => (
              <View key={i} style={styles.keyRow}>
                {row.map((k) => (
                  <KeyButton key={k} k={k as Key} onPress={press} />
                ))}
              </View>
            ))}
          </View>
          <View style={styles.sideCol}>
            <KeyButton k="C" onPress={press} tall />
            <KeyButton k="neg" onPress={press} tall />
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const KEY_LABEL: Partial<Record<Key, string>> = { '.': ',', back: '⌫', neg: '±', C: 'C' };
const KEY_A11Y: Partial<Record<Key, string>> = { '.': 'Komma', back: 'Slett', neg: 'Pluss eller minus', C: 'Nullstill' };

function KeyButton({ k, onPress, tall }: { k: Key; onPress: (k: Key) => void; tall?: boolean }) {
  const secondary = k === 'C' || k === 'neg';
  return (
    <Pressable
      onPress={() => onPress(k)}
      accessibilityRole="button"
      accessibilityLabel={KEY_A11Y[k] ?? k}
      style={({ pressed }) => [
        styles.key,
        tall && styles.keyTall,
        { backgroundColor: pressed ? '#475467' : secondary ? '#344054' : '#1D2939' },
      ]}
    >
      <Text style={[styles.keyText, secondary && { fontSize: 20 }]}>{KEY_LABEL[k] ?? k}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 8,
  },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  hint: { fontSize: 12 },
  pillsScroll: { flexGrow: 0 },
  pills: { gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  pill: { height: 40, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' },
  pillText: { fontSize: 14, fontWeight: '600' },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 12, paddingBottom: 8, gap: 4 },
  row: {
    minHeight: 56, borderRadius: 14, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  rowLeft: { flexShrink: 0, maxWidth: '55%' },
  unitName: { fontSize: 15, fontWeight: '600' },
  unitSym: { fontSize: 12, marginTop: 2 },
  unitValue: { flex: 1, textAlign: 'right', fontSize: 20, fontWeight: '600', fontVariant: ['tabular-nums'] },
  panel: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  display: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between',
    paddingHorizontal: 8, paddingBottom: 12, gap: 12,
  },
  displayLabel: { color: '#98A2B3', fontSize: 13 },
  displayRight: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'flex-end', gap: 8 },
  displayValue: { flexShrink: 1, fontSize: 40, fontWeight: '700', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  displaySym: { color: '#98A2B3', fontSize: 18, fontWeight: '600' },
  keypad: { flexDirection: 'row', gap: 8 },
  keyCols: { flex: 3, gap: 8 },
  keyRow: { flexDirection: 'row', gap: 8 },
  sideCol: { flex: 1, gap: 8 },
  key: { flex: 1, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  keyTall: { height: 112 },
  keyText: { color: '#F4F2EC', fontSize: 24, fontWeight: '600' },
});
