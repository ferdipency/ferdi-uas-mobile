import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomNav, CategoryChips, colors, EmptyState, Page, RecipeCard, Title } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function FavoritesScreen() {
  const { recipes, favoriteIds } = useAppState();
  const [category, setCategory] = useState('All');
  const favorites = useMemo(
    () => recipes.filter((recipe) => favoriteIds.includes(recipe.id) && (category === 'All' || recipe.category === category)),
    [category, favoriteIds, recipes],
  );

  return (
    <Page footer={<BottomNav active="Favorit" />}>
      <Title subtitle="Resep tersimpan untuk sesi masak berikutnya">Favorit Saya</Title>
      <CategoryChips selected={category} onSelect={setCategory} />
      {favorites.length ? favorites.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} horizontal />) : (
        <View style={styles.emptyWrap}>
          <EmptyState title="Belum ada resep tersimpan" message="Simpan resep yang kamu suka dan temukan lagi di sini." />
          <Pressable style={styles.browse} onPress={() => router.push('/search')}><Text style={styles.browseText}>Jelajahi resep</Text></Pressable>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { alignItems: 'center' },
  browse: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, backgroundColor: colors.purple },
  browseText: { color: colors.white, fontWeight: '800' },
});
