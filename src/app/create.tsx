import { router } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CategoryChips, colors, Field, FoodImage, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

const difficulties = ['Easy', 'Medium', 'Hard'] as const;
const poppins = { fontFamily: 'Poppins_400Regular' } as const;

export default function CreateRecipeScreen() {
  const { setDraft, profileName, user, isConfigured } = useAppState();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Main Course');
  const [prepTime, setPrepTime] = useState('15');
  const [cookTime, setCookTime] = useState('20');
  const [servings, setServings] = useState('2');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [error, setError] = useState('');
  const [imageAsset, setImageAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);

  const pickPhoto = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Izinkan akses foto di pengaturan perangkat untuk memilih gambar.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) {
        setImageAsset(result.assets[0]);
        setError('');
      }
    } catch (pickerError) {
      setError(pickerError instanceof Error ? pickerError.message : 'Foto tidak dapat dibuka.');
    }
  };

  const next = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('Nama dan deskripsi resep wajib diisi.');
      return;
    }
    setDraft({
      id: '',
      ownerId: user.id,
      title: title.trim(),
      description: description.trim(),
      category,
      image: imageAsset?.uri ?? '',
      imageAsset,
      author: profileName,
      prepTime: Math.max(1, Number(prepTime) || 0),
      cookTime: Math.max(1, Number(cookTime) || 0),
      servings: Math.max(1, Number(servings) || 1),
      time: Math.max(1, Number(prepTime) || 0) + Math.max(1, Number(cookTime) || 0),
      difficulty,
      rating: '5.0',
      likes: 0,
      commentCount: 0,
      ingredients: [''],
      steps: [''],
    });
    router.push('/ingredients');
  };

  if (!isConfigured || !user) {
    return (
      <Page>
        <TopBar title="Buat Resep" />
        <Text style={styles.photoHint}>Masuk ke akun Supabase untuk membagikan resep.</Text>
        <PrimaryButton title="Masuk / daftar" onPress={() => router.push('/login')} />
      </Page>
    );
  }

  return (
    <Page>
      <TopBar title="Buat Resep" />
      <Text style={styles.stepLabel}>LANGKAH 1 DARI 2 · DETAIL HIDANGAN</Text>
      <Pressable style={styles.photo} onPress={() => void pickPhoto()}>
        {imageAsset ? <FoodImage source={imageAsset.uri} style={StyleSheet.absoluteFill} /> : null}
        <View style={styles.photoCaption}>
          <Text style={styles.photoGlyph}>{imageAsset ? '✓' : '＋'}</Text>
          <Text style={styles.photoTitle}>{imageAsset ? 'Foto siap diunggah' : 'Tambahkan foto masakan'}</Text>
          <Text style={styles.photoHint}>Ketuk untuk memilih foto</Text>
        </View>
      </Pressable>
      <Field label="Nama resep" value={title} onChangeText={setTitle} placeholder="Contoh: Ayam panggang bumbu rujak" maxLength={70} />
      <Field label="Deskripsi singkat" value={description} onChangeText={setDescription} placeholder="Ceritakan rasa atau keistimewaan resep ini" multiline maxLength={180} />
      <View style={styles.formGroup}>
        <Text style={styles.label}>Kategori</Text>
        <CategoryChips selected={category} onSelect={setCategory} includeAll={false} />
      </View>
      <View style={styles.timeRow}>
        <View style={styles.timeField}><Text style={styles.label}>Persiapan (mnt)</Text><TextInput value={prepTime} onChangeText={setPrepTime} keyboardType="number-pad" style={styles.smallInput} /></View>
        <View style={styles.timeField}><Text style={styles.label}>Memasak (mnt)</Text><TextInput value={cookTime} onChangeText={setCookTime} keyboardType="number-pad" style={styles.smallInput} /></View>
      </View>
      <View style={styles.servingRow}>
        <View style={{ flex: 1 }}><Text style={styles.label}>Porsi</Text><Text style={styles.hint}>Jumlah sajian</Text></View>
        <Pressable onPress={() => setServings(String(Math.max(1, Number(servings) - 1)))} style={styles.counter}><Text style={styles.counterText}>−</Text></Pressable>
        <Text style={styles.servings}>{servings}</Text>
        <Pressable onPress={() => setServings(String(Number(servings) + 1))} style={[styles.counter, styles.counterActive]}><Text style={[styles.counterText, { color: colors.white }]}>＋</Text></Pressable>
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Tingkat kesulitan</Text>
        <View style={styles.difficultyRow}>
          {difficulties.map((item) => <Pressable key={item} onPress={() => setDifficulty(item)} style={[styles.difficulty, difficulty === item && styles.difficultyActive]}><Text style={[styles.difficultyText, difficulty === item && styles.difficultyTextActive]}>{item}</Text></Pressable>)}
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Lanjut: Bahan & langkah  →" onPress={next} />
    </Page>
  );
}

const styles = StyleSheet.create({
  stepLabel: { ...poppins, color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  photo: { height: 150, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lavender, borderRadius: 20, borderWidth: 1, borderColor: '#DDC7E4', borderStyle: 'dashed', gap: 5 },
  photoGlyph: { ...poppins, color: colors.purple, fontSize: 30, fontWeight: '700' },
  photoTitle: { ...poppins, color: colors.purple, fontWeight: '800', fontSize: 14 },
  photoHint: { ...poppins, color: colors.muted, fontSize: 11 },
  photoCaption: { alignItems: 'center', justifyContent: 'center', gap: 5, padding: 10, borderRadius: 16, backgroundColor: 'rgba(255, 249, 242, 0.88)' },
  formGroup: { gap: 9 },
  label: { ...poppins, color: colors.text, fontSize: 13, fontWeight: '800' },
  timeRow: { flexDirection: 'row', gap: 12 },
  timeField: { flex: 1, gap: 8 },
  smallInput: { ...poppins, height: 48, borderRadius: 14, paddingHorizontal: 13, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, color: colors.text },
  servingRow: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 14, backgroundColor: colors.surface, borderRadius: 17 },
  hint: { ...poppins, color: colors.muted, fontSize: 11 },
  counter: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  counterActive: { backgroundColor: colors.purple },
  counterText: { ...poppins, color: colors.purple, fontWeight: '900', fontSize: 16 },
  servings: { ...poppins, color: colors.text, fontWeight: '800', fontSize: 15 },
  difficultyRow: { flexDirection: 'row', gap: 8 },
  difficulty: { flex: 1, borderRadius: 14, backgroundColor: colors.surface, paddingVertical: 11, alignItems: 'center', borderWidth: 1, borderColor: colors.line },
  difficultyActive: { backgroundColor: colors.orange, borderColor: colors.orange },
  difficultyText: { ...poppins, color: colors.muted, fontSize: 12, fontWeight: '700' },
  difficultyTextActive: { color: colors.white },
  error: { ...poppins, color: colors.red, fontSize: 12, fontWeight: '600' },
});
