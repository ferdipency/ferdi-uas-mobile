import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { PropsWithChildren } from 'react';
import {
  ImageStyle,
  Alert,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppState } from '@/data/app-state';

export const colors = {
  cream: '#FFF2E5',
  surface: '#FFF9F2',
  purple: '#51206D',
  deepPurple: '#351047',
  lavender: '#F0DFF2',
  orange: '#F68A21',
  text: '#281638',
  muted: '#8E7C91',
  line: '#F0E2D6',
  red: '#E94D55',
  white: '#FFFFFF',
};

const font = { fontFamily: 'Poppins_400Regular' } as const;

export function Page({ children, scroll = true, style, footer }: PropsWithChildren<{ scroll?: boolean; style?: StyleProp<ViewStyle>; footer?: React.ReactNode }>) {
  const content = scroll ? (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.pageContent, style]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.page, styles.pageContent, style]}>{children}</View>
  );
  return <SafeAreaView style={styles.safeArea}>{content}{footer}</SafeAreaView>;
}

export function Title({ children, subtitle }: PropsWithChildren<{ subtitle?: string }>) {
  return (
    <View style={styles.titleBlock}>
      <Text style={styles.title}>{children}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function TopBar({ title, back = true, action }: { title: string; back?: boolean; action?: React.ReactNode }) {
  return (
    <View style={styles.topBar}>
      {back ? (
        <Pressable
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/profile');
            }
          }}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali">
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
      ) : null}
      <Text style={styles.topTitle}>{title}</Text>
      {action ?? <View style={styles.topSpacer} />}
    </View>
  );
}

export function BottomNav({ active }: { active: string }) {
  const tabs: { label: string; icon: number; route: Href }[] = [
    { label: 'Home', icon: require('@/assets/images/icon/Home-icon.png'), route: '/' },
    { label: 'Search', icon: require('@/assets/images/icon/Search-Icon.png'), route: '/search' },
    { label: 'Buat', icon: require('@/assets/images/icon/Add-Icon.png'), route: '/create' },
    { label: 'Favorit', icon: require('@/assets/images/icon/Favorit-Icon.png'), route: '/favorites' },
    { label: 'Profil', icon: require('@/assets/images/icon/Profile.png'), route: '/profile' },
  ];
  return (
    <View style={styles.bottomBar}>
      {tabs.map((tab) => {
        const selected = active === tab.label;
        return (
          <Pressable
            key={tab.label}
            onPress={() => router.push(tab.route)}
            style={[styles.tab, selected && styles.activeTab]}
            accessibilityRole="button"
            accessibilityState={{ selected }}>
            <Image
              source={tab.icon}
              style={[styles.tabIcon, tab.label === 'Buat' && styles.createTabIcon]}
              contentFit="contain"
            />
            <Text style={[styles.tabLabel, selected && styles.selectedTabLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PrimaryButton({ title, onPress, secondary = false, style }: { title: string; onPress: () => void; secondary?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} style={[styles.primaryButton, secondary && styles.secondaryButton, style]} accessibilityRole="button">
      <Text style={[styles.primaryButtonText, secondary && styles.secondaryButtonText]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && styles.multiline]}
        {...props}
      />
    </View>
  );
}

export function FoodImage({ source, style }: { source: string | number; style: StyleProp<ImageStyle> }) {
  return <Image source={source} contentFit="cover" transition={180} style={style} />;
}

export function ConnectionNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.connectionNotice}>
      <Text style={styles.connectionTitle}>Belum terhubung</Text>
      <Text style={styles.connectionText}>{message}</Text>
      {onRetry ? <Pressable onPress={onRetry} style={styles.retryButton}><Text style={styles.retryText}>Coba lagi</Text></Pressable> : null}
    </View>
  );
}

export function RecipeCard({ recipe, horizontal = false }: { recipe: import('@/data/app-state').Recipe; horizontal?: boolean }) {
  const { favoriteIds, toggleFavorite, likedIds, toggleLike } = useAppState();
  const saved = favoriteIds.includes(recipe.id);
  const liked = likedIds.includes(recipe.id);
  return (
    <View style={styles.recipeCard}>
      <Pressable onPress={() => router.push(`/recipe/${recipe.id}` as Href)} style={[styles.recipeRow, !horizontal && styles.verticalCard]} accessibilityRole="button">
        <FoodImage source={recipe.image} style={horizontal ? styles.rowImage : styles.cardImage} />
        <View style={styles.recipeInfo}>
          <Text style={styles.categoryText}>{recipe.category.toUpperCase()}</Text>
          <Text style={styles.recipeTitle} numberOfLines={2}>{recipe.title}</Text>
          <Text style={styles.recipeMeta} numberOfLines={1}>oleh {recipe.author}</Text>
          <View style={styles.recipeMetaRow}>
            <Image source={require('@/assets/images/more-icon/waktu.png')} style={styles.recipeMetaIcon} contentFit="contain" />
            <Text style={styles.recipeMeta}>{recipe.time} mnt · {recipe.difficulty}</Text>
            <Image source={require('@/assets/images/more-icon/level.png')} style={styles.recipeMetaIcon} contentFit="contain" />
            <Text style={styles.recipeMeta}>{recipe.rating}</Text>
          </View>
        </View>
      </Pressable>
      <View style={styles.quickActions}>
        <Pressable onPress={() => {
          void toggleLike(recipe.id).catch((error: unknown) => Alert.alert('Tidak dapat memberi suka', error instanceof Error ? error.message : 'Silakan coba lagi.'));
        }} style={styles.quickAction} accessibilityRole="button" accessibilityLabel={`${liked ? 'Batal suka' : 'Suka'} ${recipe.title}`}>
          <Image
            source={liked
              ? require('@/assets/images/more-icon/after-like.png')
              : require('@/assets/images/more-icon/before-like.png')}
            style={styles.quickGlyph}
            contentFit="contain"
          />
          <Text style={styles.quickText}>{recipe.likes + (liked ? 1 : 0)}</Text>
        </Pressable>
        <Pressable onPress={() => {
          void toggleFavorite(recipe.id).catch((error: unknown) => Alert.alert('Tidak dapat menyimpan resep', error instanceof Error ? error.message : 'Silakan coba lagi.'));
        }} style={styles.quickAction} accessibilityRole="button" accessibilityLabel={`${saved ? 'Hapus bookmark' : 'Simpan'} ${recipe.title}`}>
          <Image
            source={saved
              ? require('@/assets/images/more-icon/after-simpan.png')
              : require('@/assets/images/more-icon/before-simpan.png')}
            style={styles.quickGlyph}
            contentFit="contain"
          />
        </Pressable>
      </View>
    </View>
  );
}

export function CategoryChips({ selected, onSelect, includeAll = true }: { selected: string; onSelect: (value: string) => void; includeAll?: boolean }) {
  const categories = includeAll ? ['All', 'Breakfast', 'Main Course', 'Soup', 'Snack', 'Drink', 'Dessert'] : ['Breakfast', 'Main Course', 'Soup', 'Snack', 'Drink', 'Dessert'];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipList}>
      {categories.map((category) => (
        <Pressable key={category} onPress={() => onSelect(category)} style={[styles.chip, selected === category && styles.selectedChip]} accessibilityRole="button">
          <Text style={[styles.chipText, selected === category && styles.selectedChipText]}>{category}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onPress} style={styles.sectionActionWrap}>
          <Text style={styles.sectionAction}>{action}</Text>
          <Image source={require('@/assets/images/more-icon/panah.png')} style={styles.sectionActionIcon} contentFit="contain" />
        </Pressable>
      ) : null}
    </View>
  );
}

export function getBuiltinAvatarSource(source: string): number {
  const number = Number(source.split(':')[1]);
  const sources = [
    require('@/assets/images/Wajah/PP Default.png'),
    require('@/assets/images/Wajah/1.png'),
    require('@/assets/images/Wajah/2.png'),
    require('@/assets/images/Wajah/3.png'),
    require('@/assets/images/Wajah/4.png'),
    require('@/assets/images/Wajah/5.png'),
    require('@/assets/images/Wajah/6.png'),
    require('@/assets/images/Wajah/7.png'),
    require('@/assets/images/Wajah/8.png'),
  ];

  return source === 'builtin:default'
    ? sources[0]
    : sources[number >= 1 && number <= 8 ? number : 0];
}

export function Avatar({ label, size = 44, source }: { label: string; size?: number; source?: string | null }) {
  if (source?.startsWith('builtin:')) {
    const builtinSource = getBuiltinAvatarSource(source);
    return (
      <Image
        source={builtinSource}
        style={[{ width: size, height: size, borderRadius: size / 2 }]}
        contentFit="cover"
      />
    );
  }
  if (source) {
    return <Image source={{ uri: source }} style={[{ width: size, height: size, borderRadius: size / 2 }]} contentFit="cover" />;
  }
  const initials = label.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  return <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}><Text style={styles.avatarText}>{initials}</Text></View>;
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return <View style={styles.emptyState}><Text style={styles.emptyGlyph}>✦</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyMessage}>{message}</Text></View>;
}

export const uiStyles = StyleSheet.create({
  surface: { backgroundColor: colors.surface, borderRadius: 22, padding: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  inline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { color: colors.muted, fontSize: 13, ...font },
  body: { color: colors.text, fontSize: 15, lineHeight: 23, ...font },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 14 },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, alignItems: 'center', backgroundColor: colors.cream },
  page: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: colors.cream },
  pageContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28, gap: 18 },
  titleBlock: { gap: 4, paddingTop: 5 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, ...font },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20, ...font },
  topBar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' },
  backGlyph: { color: colors.purple, fontSize: 32, lineHeight: 35, marginTop: -4, ...font },
  topTitle: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '800', ...font },
  topSpacer: { width: 42 },
  bottomBar: { width: '100%', maxWidth: 520, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8, paddingTop: 8, paddingBottom: 8 },
  tab: { flex: 1, minHeight: 58, marginHorizontal: 3, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 3 },
  activeTab: { backgroundColor: colors.lavender },
  tabIcon: { width: 24, height: 24 },
  createTabIcon: { width: 34, height: 34 },
  tabLabel: { color: colors.muted, fontSize: 10, ...font },
  selectedTabLabel: { color: colors.purple, fontWeight: '700' },
  primaryButton: { minHeight: 50, backgroundColor: colors.purple, borderRadius: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18 },
  primaryButtonText: { color: colors.white, fontSize: 15, fontWeight: '700', ...font },
  secondaryButton: { backgroundColor: colors.lavender },
  secondaryButtonText: { color: colors.purple },
  fieldGroup: { gap: 8 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: '700', ...font },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.line, borderRadius: 15, paddingHorizontal: 15, backgroundColor: colors.surface, color: colors.text, fontSize: 14, ...font },
  multiline: { minHeight: 100, paddingTop: 13, textAlignVertical: 'top' },
  recipeRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  recipeCard: { overflow: 'hidden', backgroundColor: colors.surface, borderRadius: 20, padding: 11, gap: 9 },
  verticalCard: { flexDirection: 'column', alignItems: 'stretch' },
  rowImage: { width: 92, height: 92, borderRadius: 15, backgroundColor: colors.lavender },
  cardImage: { width: '100%', height: 145, borderRadius: 15, backgroundColor: colors.lavender },
  recipeInfo: { flex: 1, gap: 4 },
  categoryText: { color: colors.orange, fontSize: 10, fontWeight: '800', letterSpacing: 0.6, ...font },
  recipeTitle: { color: colors.text, fontSize: 15, fontWeight: '800', lineHeight: 19, ...font },
  recipeMeta: { color: colors.muted, fontSize: 11, ...font },
  quickActions: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 2 },
  quickAction: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 25 },
  recipeMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  recipeMetaIcon: { width: 13, height: 13 },
  quickGlyph: { width: 17, height: 17 },
  quickText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  connectionNotice: { backgroundColor: '#FFF7E8', borderWidth: 1, borderColor: '#F3D7A7', borderRadius: 18, padding: 14, gap: 7 },
  connectionTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  connectionText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  retryButton: { alignSelf: 'flex-start', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 13, backgroundColor: colors.purple, marginTop: 2 },
  retryText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  chipList: { gap: 8, paddingRight: 20 },
  chip: { paddingVertical: 9, paddingHorizontal: 15, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  selectedChip: { backgroundColor: colors.purple, borderColor: colors.purple },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '600', ...font },
  selectedChipText: { color: colors.white },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', ...font },
  sectionAction: { color: colors.purple, fontSize: 12, fontWeight: '700', ...font },
  sectionActionWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sectionActionIcon: { width: 14, height: 14 },
  avatar: { backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.purple, fontWeight: '800', fontSize: 14, ...font },
  emptyState: { alignItems: 'center', paddingHorizontal: 28, paddingVertical: 60, gap: 10 },
  emptyGlyph: { color: colors.orange, fontSize: 42 },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '800', ...font },
  emptyMessage: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', ...font },
});
