import { router } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CategoryChips, colors, Field, FoodImage, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

const difficultyLevels = ['Easy', 'Medium', 'Hard'] as const;
const poppins = { fontFamily: 'Poppins_400Regular' } as const;

export default function EditRecipeScreen() {
  const { draft, setDraft, deleteRecipe, user } = useAppState();
  const [title, setTitle] = useState(draft?.title ?? '');
  const [description, setDescription] = useState(draft?.description ?? '');
  const [category, setCategory] = useState(draft?.category ?? 'Main Course');
  const [prepTime, setPrepTime] = useState(String(draft?.prepTime ?? 15));
  const [cookTime, setCookTime] = useState(String(draft?.cookTime ?? 20));
  const [servings, setServings] = useState(String(draft?.servings ?? 2));
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>(draft?.difficulty ?? 'Easy');
  const [error, setError] = useState('');
  const [imageAsset, setImageAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);

  if (!draft) {
    return <Page><TopBar title="Edit Resep" /><Text style={styles.error}>Resep yang akan diedit tidak ditemukan.</Text></Page>;
  }

  const next = () => {
    if (!user || user.id !== draft.ownerId) {
      setError('Kamu hanya dapat mengubah resep milik akun sendiri.');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('Nama dan deskripsi resep wajib diisi.');
      return;
    }
    const prep = Math.max(1, Number(prepTime) || 1);
    const cook = Math.max(1, Number(cookTime) || 1);
    setDraft({
      ...draft,
      image: imageAsset?.uri ?? draft.image,
      imageAsset,
      title: title.trim(),
      description: description.trim(),
      category,
      prepTime: prep,
      cookTime: cook,
      time: prep + cook,
      servings: Math.max(1, Number(servings) || 1),
      difficulty,
    });
    router.push('/ingredients');
  };

  const removeRecipe = async () => {
    try {
      await deleteRecipe(draft.id);
      setDraft(null);
      router.replace('/');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Resep gagal dihapus.');
    }
  };

  const confirmDelete = () => {
    Alert.alert('Hapus resep?', 'Resep yang dihapus tidak dapat dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => void removeRecipe() },
    ]);
  };

  const pickPhoto = async () => {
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
      if (!result.canceled) setImageAsset(result.assets[0]);
    } catch (pickerError) {
      setError(pickerError instanceof Error ? pickerError.message : 'Foto tidak dapat dibuka.');
    }
  };

  return (
    <Page>
      <TopBar title="Edit Resep" action={<Pressable onPress={confirmDelete}><Text style={styles.delete}>Hapus</Text></Pressable>} />
      <Text style={styles.stepLabel}>LANGKAH 1 DARI 2 · PERBARUI DETAIL</Text>
      <Pressable style={styles.photo} onPress={() => void pickPhoto()}>
        <FoodImage source={imageAsset?.uri ?? draft.image} style={StyleSheet.absoluteFill} />
        <Text style={styles.photoTitle}>Ketuk untuk mengganti foto</Text>
      </Pressable>
      <Field label="Nama resep" value={title} onChangeText={setTitle} placeholder="Nama resep" />
      <Field label="Deskripsi singkat" value={description} onChangeText={setDescription} placeholder="Deskripsi resep" multiline />
      <View style={styles.formGroup}><Text style={styles.label}>Kategori</Text><CategoryChips selected={category} onSelect={setCategory} /></View>
      <View style={styles.timeRow}>
        <View style={styles.timeField}><Text style={styles.label}>Persiapan (mnt)</Text><TextInput value={prepTime} onChangeText={setPrepTime} keyboardType="number-pad" style={styles.smallInput} /></View>
        <View style={styles.timeField}><Text style={styles.label}>Memasak (mnt)</Text><TextInput value={cookTime} onChangeText={setCookTime} keyboardType="number-pad" style={styles.smallInput} /></View>
      </View>
      <View style={styles.timeRow}>
        <View style={styles.timeField}><Text style={styles.label}>Porsi</Text><TextInput value={servings} onChangeText={setServings} keyboardType="number-pad" style={styles.smallInput} /></View>
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Tingkat kesulitan</Text>
        <View style={styles.difficultyRow}>
          {difficultyLevels.map((level) => <Pressable key={level} onPress={() => setDifficulty(level)} style={[styles.difficulty, difficulty === level && styles.difficultyActive]}><Text style={[styles.difficultyText, difficulty === level && styles.difficultyTextActive]}>{level}</Text></Pressable>)}
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Lanjut: Bahan & langkah  →" onPress={next} />
    </Page>
  );
}

const styles = StyleSheet.create({
  stepLabel: { ...poppins, color: colors.muted, fontSize: 10, fontWeight: '800' },
  photo: { height: 130, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: colors.lavender, overflow: 'hidden' },
  photoTitle: { ...poppins, color: colors.white, fontSize: 13, fontWeight: '800', backgroundColor: 'rgba(53, 16, 71, 0.72)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  formGroup: { gap: 8 },
  label: { ...poppins, color: colors.text, fontSize: 13, fontWeight: '800' },
  timeRow: { flexDirection: 'row', gap: 12 },
  timeField: { flex: 1, gap: 8 },
  smallInput: { ...poppins, height: 48, borderRadius: 14, paddingHorizontal: 13, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, color: colors.text },
  difficultyRow: { flexDirection: 'row', gap: 8 },
  difficulty: { flex: 1, borderRadius: 14, backgroundColor: colors.surface, paddingVertical: 11, alignItems: 'center', borderWidth: 1, borderColor: colors.line },
  difficultyActive: { backgroundColor: colors.orange, borderColor: colors.orange },
  difficultyText: { ...poppins, color: colors.muted, fontSize: 12, fontWeight: '700' },
  difficultyTextActive: { color: colors.white },
  delete: { ...poppins, color: colors.red, fontWeight: '800', padding: 10 },
  error: { ...poppins, color: colors.red, fontSize: 13 },
});
