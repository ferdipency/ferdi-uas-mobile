import { Href, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { BottomNav, CategoryChips, colors, ConnectionNotice, FoodImage, Page, RecipeCard, SectionTitle } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function HomeScreen() {
  const { recipes, loading, error, retryConnection } = useAppState();
  const [category, setCategory] = useState('All');
  const featured = recipes[0];
  const visibleRecipes = recipes.filter((recipe) => category === 'All' || recipe.category === category);

  return (
    <Page footer={<BottomNav active="Home" />}>
      <View style={styles.top}>
        <View>
          <Text style={styles.eyebrow}>Hai, Chef! 👋</Text>
          <Text style={styles.brand}>DAPUR BERSAMA</Text>
          <Text style={styles.tagline}>Masak hangat. Berbagi cerita.</Text>
        </View>
        <Pressable onPress={() => router.push('/settings')} style={styles.notification}>
          <Image source={require('@/assets/images/icon/Settings-icon.png')} style={styles.notificationIcon} contentFit="contain" />
        </Pressable>
      </View>

      <Pressable onPress={() => router.push('/search')} style={styles.searchBar}>
        <Image source={require('@/assets/images/icon/Search-Icon.png')} style={styles.searchGlyph} contentFit="contain" />
        <Text style={styles.searchPlaceholder}>Cari resep, bahan, atau chef...</Text>
      </Pressable>

      {error ? (
        <ConnectionNotice
          message={error}
          onRetry={error.includes('.env.local') ? undefined : () => {
            void retryConnection().catch((refreshError: unknown) => Alert.alert('Gagal memuat data', refreshError instanceof Error ? refreshError.message : 'Silakan coba lagi.'));
          }}
        />
      ) : null}

      {featured ? (
        <Pressable onPress={() => router.push(`/recipe/${featured.id}` as Href)} style={styles.hero}>
          <FoodImage source={featured.image} style={StyleSheet.absoluteFill} />
          <View style={styles.heroShade} />
          <View style={styles.heroCopy}>
            <Text style={styles.heroTag}>RESEP PILIHAN MINGGU INI</Text>
            <Text style={styles.heroTitle}>Rasa rumahan,{'\n'}cerita istimewa.</Text>
            <Text style={styles.heroSubtitle}>{featured.title}</Text>
            <View style={styles.heroButton}><Text style={styles.heroButtonText}>Lihat resep  →</Text></View>
          </View>
        </Pressable>
      ) : (
        <View style={styles.emptyHero}>
          <Text style={styles.emptyTitle}>{loading ? 'Memuat resep...' : 'Mulai dari dapurmu'}</Text>
          <Text style={styles.emptyText}>{loading ? 'Mengambil resep terbaru.' : 'Resep dari komunitas akan muncul di sini.'}</Text>
          <Pressable onPress={() => router.push('/create')} style={styles.heroButton}><Text style={styles.heroButtonText}>＋ Buat resep</Text></Pressable>
        </View>
      )}

      <View style={styles.categories}>
        <SectionTitle title="Jelajahi kategori" action="Cari" onPress={() => router.push('/search')} />
        <CategoryChips selected={category} onSelect={setCategory} />
      </View>

      <View style={styles.section}>
        <SectionTitle title="Pilihan populer" action="Lihat semua" onPress={() => router.push('/search')} />
        {visibleRecipes.slice(0, 4).map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} horizontal />)}
        {!visibleRecipes.length && !loading ? <Text style={styles.emptyText}>Belum ada resep di kategori ini.</Text> : null}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  eyebrow: { color: colors.muted, fontSize: 13 },
  brand: { color: colors.purple, fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { color: colors.muted, fontSize: 11 },
  notification: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  notificationIcon: { width: 24, height: 24 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, minHeight: 52, borderRadius: 18, backgroundColor: colors.surface },
  searchGlyph: { width: 25, height: 25 },
  searchPlaceholder: { flex: 1, color: colors.muted, fontSize: 13 },
  hero: { height: 220, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.deepPurple, justifyContent: 'center' },
  emptyHero: { height: 180, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.deepPurple, justifyContent: 'center', alignItems: 'flex-start', paddingHorizontal: 20, gap: 8 },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(39, 12, 52, 0.62)' },
  heroCopy: { paddingHorizontal: 20, gap: 7, alignItems: 'flex-start' },
  heroTag: { color: '#FFD18E', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.white, fontSize: 27, fontWeight: '900', lineHeight: 30 },
  heroSubtitle: { color: '#F6EAF7', fontSize: 12, maxWidth: '75%' },
  heroButton: { backgroundColor: colors.orange, paddingHorizontal: 15, paddingVertical: 9, borderRadius: 16, marginTop: 4 },
  heroButtonText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  emptyTitle: { color: colors.white, fontSize: 21, fontWeight: '900' },
  emptyText: { color: colors.muted, fontSize: 12 },
  categories: { gap: 12 },
  section: { gap: 11, paddingBottom: 6 },
});
