import { Href, router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { Avatar, colors, FoodImage, Page, PrimaryButton, TopBar, uiStyles } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

const poppins = { fontFamily: 'Poppins_400Regular' } as const;

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, favoriteIds, toggleFavorite, likedIds, toggleLike, setDraft, user } = useAppState();
  const recipe = useMemo(() => recipes.find((item) => item.id === id), [id, recipes]);

  if (!recipe) {
    return <Page><TopBar title="Resep tidak ditemukan" /><Text style={styles.muted}>Resep ini mungkin sudah dihapus.</Text></Page>;
  }

  const saved = favoriteIds.includes(recipe.id);
  const liked = likedIds.includes(recipe.id);
  return (
    <Page>
      <TopBar title="Detail Resep" />
      <FoodImage source={recipe.image} style={styles.heroImage} />
      <View style={styles.titleArea}>
        <View style={styles.badges}>
          <Text style={styles.categoryBadge}>{recipe.category}</Text>
          <View style={styles.ratingBadge}>
            <Image source={require('@/assets/images/more-icon/level.png')} style={styles.ratingIcon} contentFit="contain" />
            <Text style={styles.rating}>{recipe.rating}</Text>
          </View>
        </View>
        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.description}>{recipe.description}</Text>
      </View>

      <Pressable onPress={() => router.push('/profile')} style={[uiStyles.surface, uiStyles.row]}>
        <Avatar label={recipe.author} />
        <View style={styles.authorInfo}><Text style={styles.author}>{recipe.author}</Text><Text style={styles.muted}>Lihat profil chef</Text></View>
        <Image source={require('@/assets/images/more-icon/panah.png')} style={styles.chevron} contentFit="contain" />
      </Pressable>

      <View style={styles.stats}>
        {[
          [require('@/assets/images/more-icon/waktu.png'), `${recipe.prepTime} mnt`, 'Persiapan'],
          [require('@/assets/images/more-icon/masak.png'), `${recipe.cookTime} mnt`, 'Memasak'],
          [require('@/assets/images/more-icon/posri.png'), `${recipe.servings} porsi`, 'Sajian'],
          [require('@/assets/images/more-icon/level.png'), recipe.difficulty, 'Level'],
        ].map(([icon, value, label]) => (
          <View key={String(label)} style={styles.stat}>
            <Image source={icon as number} style={styles.statIcon} contentFit="contain" />
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => {
          void toggleLike(recipe.id).catch((actionError: unknown) => Alert.alert('Tidak dapat memberi suka', actionError instanceof Error ? actionError.message : 'Silakan coba lagi.'));
        }} style={styles.action}>
          <Image source={liked ? require('@/assets/images/more-icon/after-like.png') : require('@/assets/images/more-icon/before-like.png')} style={styles.actionGlyph} contentFit="contain" />
          <Text style={styles.actionText}>{recipe.likes + (liked ? 1 : 0)}</Text>
        </Pressable>
        <Pressable onPress={() => router.push(`/comments/${recipe.id}` as Href)} style={styles.action}>
          <Image source={require('@/assets/images/more-icon/komentar.png')} style={styles.actionGlyph} contentFit="contain" />
          <Text style={styles.actionText}>{recipe.commentCount} komentar</Text>
        </Pressable>
        <Pressable onPress={() => {
          void toggleFavorite(recipe.id).catch((actionError: unknown) => Alert.alert('Tidak dapat menyimpan resep', actionError instanceof Error ? actionError.message : 'Silakan coba lagi.'));
        }} style={styles.action}>
          <Image source={saved ? require('@/assets/images/more-icon/after-simpan.png') : require('@/assets/images/more-icon/before-simpan.png')} style={styles.actionGlyph} contentFit="contain" />
          <Text style={styles.actionText}>{saved ? 'Tersimpan' : 'Simpan'}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Bahan-bahan</Text><Text style={styles.muted}>{recipe.ingredients.length} bahan</Text></View>
        {recipe.ingredients.map((ingredient, index) => (
          <View key={`${ingredient}-${index}`} style={styles.ingredient}><Text style={styles.bullet}>•</Text><Text style={styles.ingredientText}>{ingredient}</Text></View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cara membuat</Text>
        {recipe.steps.map((step, index) => (
          <View key={`${step}-${index}`} style={styles.step}><Text style={styles.stepNumber}>{index + 1}</Text><Text style={styles.stepText}>{step}</Text></View>
        ))}
      </View>
      {recipe.ownerId === user?.id ? (
        <PrimaryButton title="Edit resep" secondary onPress={() => { setDraft(recipe); router.push('/edit'); }} />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  heroImage: { width: '100%', height: 245, borderRadius: 24, backgroundColor: colors.lavender },
  titleArea: { gap: 8 },
  badges: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryBadge: { ...poppins, color: colors.white, backgroundColor: colors.orange, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden', borderRadius: 14, fontSize: 11, fontWeight: '800' },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.surface, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 14 },
  ratingIcon: { width: 14, height: 14 },
  rating: { ...poppins, color: colors.purple, fontWeight: '800', fontSize: 12 },
  title: { ...poppins, color: colors.text, fontSize: 25, fontWeight: '900', lineHeight: 30 },
  description: { ...poppins, color: colors.muted, fontSize: 14, lineHeight: 21 },
  authorInfo: { flex: 1, gap: 3 },
  author: { ...poppins, color: colors.text, fontWeight: '800', fontSize: 14 },
  muted: { ...poppins, color: colors.muted, fontSize: 12 },
  chevron: { width: 18, height: 18 },
  stats: { flexDirection: 'row', gap: 9 },
  stat: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 14, backgroundColor: colors.surface, borderRadius: 17 },
  statIcon: { width: 21, height: 21 },
  statValue: { ...poppins, color: colors.text, fontSize: 13, fontWeight: '800' },
  statLabel: { ...poppins, color: colors.muted, fontSize: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.lavender, padding: 12, borderRadius: 17 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionGlyph: { width: 21, height: 21 },
  actionText: { ...poppins, color: colors.text, fontSize: 12, fontWeight: '700' },
  section: { gap: 10 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { ...poppins, color: colors.text, fontSize: 18, fontWeight: '900' },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, borderRadius: 14, backgroundColor: colors.surface },
  bullet: { color: colors.orange, fontSize: 20 },
  ingredientText: { ...poppins, color: colors.text, fontSize: 13 },
  step: { flexDirection: 'row', gap: 12, backgroundColor: colors.surface, padding: 14, borderRadius: 16 },
  stepNumber: { backgroundColor: colors.lavender, color: colors.purple, width: 28, height: 28, textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden', borderRadius: 14, fontWeight: '900' },
  stepText: { ...poppins, flex: 1, color: colors.text, lineHeight: 20, fontSize: 13 },
});
