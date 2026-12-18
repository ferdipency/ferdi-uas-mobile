import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, BottomNav, colors, Page, RecipeCard, SectionTitle, Title, uiStyles } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function ProfileScreen() {
  const { recipes, profileName, profileBio, profileAvatarUrl, user, loading } = useAppState();
  const myRecipes = recipes.filter((recipe) => recipe.ownerId === user?.id);

  return (
    <Page footer={<BottomNav active="Profil" />}>
      <View style={styles.header}>
        <Title subtitle="Kumpulan cerita dari dapurmu">Profil Chef</Title>
        <Pressable onPress={() => router.push('/settings')} style={styles.settings} accessibilityRole="button" accessibilityLabel="Pengaturan">
          <Image source={require('@/assets/images/icon/Settings-icon.png')} style={styles.settingsIcon} contentFit="contain" />
        </Pressable>
      </View>
      <View style={styles.profileCard}>
        <Avatar label={profileName || 'Chef'} size={76} source={profileAvatarUrl} />
        <Text style={styles.name}>{profileName || 'Profil Chef'}</Text>
        <Text style={styles.bio}>{profileBio || 'Masuk untuk melihat profil dan resep milikmu.'}</Text>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.statNumber}>{myRecipes.length}</Text><Text style={styles.statLabel}>Resep</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={[styles.statNumber, { color: colors.red }]}>{myRecipes.reduce((sum, item) => sum + item.likes, 0)}</Text><Text style={styles.statLabel}>Total suka</Text></View>
        </View>
        {user ? <Text onPress={() => router.push('/profile-edit')} style={styles.editProfile}>✎  Edit profil</Text> : <Text onPress={() => router.push('/login')} style={styles.editProfile}>Masuk / daftar</Text>}
      </View>
      <SectionTitle title="Resep yang saya bagikan" />
      {myRecipes.length ? myRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} horizontal />) : loading ? (
        <View style={uiStyles.surface}><Text style={styles.noRecipes}>Memuat data profil...</Text></View>
      ) : (
        <View style={uiStyles.surface}>
          <Text style={styles.noRecipes}>Belum ada resep yang dibagikan.</Text>
          <Text onPress={() => router.push('/create')} style={styles.createLink}>＋  Buat resep pertamamu</Text>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settings: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  settingsIcon: { width: 24, height: 24 },
  profileCard: { alignItems: 'center', gap: 11, padding: 20, borderRadius: 24, backgroundColor: colors.surface },
  name: { color: colors.text, fontSize: 20, fontWeight: '900' },
  bio: { color: colors.muted, textAlign: 'center', lineHeight: 20, fontSize: 13, paddingHorizontal: 12 },
  stats: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 16, paddingVertical: 13, width: '100%' },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statNumber: { color: colors.purple, fontSize: 17, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11 },
  statDivider: { width: 1, height: 34, backgroundColor: '#DDC7E4' },
  editProfile: { color: colors.purple, fontWeight: '800', backgroundColor: colors.lavender, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 17 },
  noRecipes: { color: colors.muted, fontSize: 13, marginBottom: 10 },
  createLink: { color: colors.purple, fontWeight: '800', fontSize: 13 },
});
