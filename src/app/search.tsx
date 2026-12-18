import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';

import { BottomNav, CategoryChips, colors, Page, RecipeCard, Title } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function SearchScreen() {
  const { recipes } = useAppState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [maxTime, setMaxTime] = useState(0);
  const [difficulty, setDifficulty] = useState('Any');
  const [popular, setPopular] = useState(true);

  const results = useMemo(() => recipes
    .filter((recipe) => recipe.title.toLowerCase().includes(query.toLowerCase()) || recipe.ingredients.some((item) => item.toLowerCase().includes(query.toLowerCase())))
    .filter((recipe) => category === 'All' || recipe.category === category)
    .filter((recipe) => !maxTime || recipe.time <= maxTime)
    .filter((recipe) => difficulty === 'Any' || recipe.difficulty === difficulty)
    .sort((a, b) => popular ? b.likes - a.likes : recipes.indexOf(a) - recipes.indexOf(b)), [category, difficulty, maxTime, popular, query, recipes]);

  return (
    <Page footer={<BottomNav active="Search" />}>
      <Title subtitle="Temukan hidangan untuk suasana hatimu">Cari Resep</Title>
      <View style={styles.searchField}>
        <Image source={require('@/assets/images/icon/Search-Icon.png')} style={styles.searchIcon} contentFit="contain" />
        <TextInput value={query} onChangeText={setQuery} placeholder="Nama resep atau bahan..." placeholderTextColor={colors.muted} style={styles.input} />
        {query ? <Pressable onPress={() => setQuery('')}><Text style={styles.clear}>×</Text></Pressable> : null}
      </View>
      <CategoryChips selected={category} onSelect={setCategory} />
      <View style={styles.filterPanel}>
        <Text style={styles.filterTitle}>Waktu memasak</Text>
        <View style={styles.filterRow}>
          {[['Semua', 0], ['≤ 30 mnt', 30], ['≤ 60 mnt', 60]].map(([label, value]) => (
            <Pressable key={String(label)} onPress={() => setMaxTime(Number(value))} style={[styles.filterChip, maxTime === value && styles.filterActive]}>
              <Text style={[styles.filterText, maxTime === value && styles.filterTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.filterTitle}>Tingkat kesulitan</Text>
        <View style={styles.filterRow}>
          {['Any', 'Easy', 'Medium', 'Hard'].map((level) => (
            <Pressable key={level} onPress={() => setDifficulty(level)} style={[styles.filterChip, difficulty === level && styles.filterActive]}>
              <Text style={[styles.filterText, difficulty === level && styles.filterTextActive]}>{level === 'Any' ? 'Semua' : level}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{results.length} resep ditemukan</Text>
        <Pressable onPress={() => setPopular((current) => !current)}><Text style={styles.sort}>{popular ? 'Populer ↓' : 'Terbaru ↓'}</Text></Pressable>
      </View>
      {results.length ? results.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} horizontal />) : (
        <View style={styles.empty}><Text style={styles.emptyTitle}>Belum ada resep</Text><Text style={styles.emptyText}>Coba kata kunci atau filter yang lain.</Text></View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  searchField: { minHeight: 52, borderRadius: 17, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 9 },
  searchIcon: { width: 24, height: 24 },
  input: { flex: 1, color: colors.text, fontSize: 14 },
  clear: { color: colors.muted, fontSize: 24 },
  filterPanel: { padding: 14, gap: 10, backgroundColor: colors.surface, borderRadius: 18 },
  filterTitle: { color: colors.text, fontWeight: '800', fontSize: 12, marginTop: 2 },
  filterRow: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  filterChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 14, backgroundColor: colors.cream },
  filterActive: { backgroundColor: colors.purple },
  filterText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  filterTextActive: { color: colors.white },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultCount: { color: colors.muted, fontSize: 12 },
  sort: { color: colors.purple, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
  emptyTitle: { color: colors.text, fontWeight: '800', fontSize: 18 },
  emptyText: { color: colors.muted, fontSize: 13 },
});
