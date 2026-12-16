import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function IngredientsScreen() {
  const { draft, setDraft, saveRecipe, user } = useAppState();
  const [ingredients, setIngredients] = useState(draft?.ingredients ?? ['']);
  const [steps, setSteps] = useState(draft?.steps ?? ['']);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const publish = async () => {
    const cleanIngredients = ingredients.map((item) => item.trim()).filter(Boolean);
    const cleanSteps = steps.map((item) => item.trim()).filter(Boolean);
    if (!draft) {
      setError('Detail resep belum tersedia. Kembali dan lengkapi resep terlebih dahulu.');
      return;
    }
    if (!user) {
      router.push('/login');
      return;
    }
    if (!cleanIngredients.length || !cleanSteps.length) {
      setError('Tambahkan setidaknya satu bahan dan satu langkah memasak.');
      return;
    }
    const ready = { ...draft, ingredients: cleanIngredients, steps: cleanSteps };
    setSaving(true);
    setError('');
    try {
      await saveRecipe(ready);
      setDraft(null);
      router.replace('/');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Resep gagal disimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <TopBar title="Bahan & Langkah" />
      <Text style={styles.subtitle}>LANGKAH 2 DARI 2 · {draft?.title ?? 'RESEP BARU'}</Text>
      <View style={styles.sectionHeader}>
        <Text style={styles.heading}>Bahan-bahan ({ingredients.length})</Text>
        <Pressable onPress={() => setIngredients((current) => [...current, ''])}><Text style={styles.add}>＋ Tambah bahan</Text></Pressable>
      </View>
      {ingredients.map((item, index) => (
        <View key={`ingredient-${index}`} style={styles.editorRow}>
          <TextInput value={item} onChangeText={(value) => setIngredients((current) => current.map((entry, i) => i === index ? value : entry))} placeholder={`Contoh: 2 siung bawang putih`} placeholderTextColor={colors.muted} style={styles.input} />
          <Pressable onPress={() => setIngredients((current) => current.filter((_, i) => i !== index))} style={styles.delete}><Text style={styles.deleteText}>×</Text></Pressable>
        </View>
      ))}
      <View style={styles.sectionHeader}>
        <Text style={styles.heading}>Langkah memasak ({steps.length})</Text>
        <Pressable onPress={() => setSteps((current) => [...current, ''])}><Text style={[styles.add, { color: colors.purple }]}>＋ Tambah langkah</Text></Pressable>
      </View>
      {steps.map((step, index) => (
        <View key={`step-${index}`} style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <Text style={styles.stepLabel}>LANGKAH {index + 1}</Text>
            <View style={styles.stepActions}>
              <Pressable disabled={index === 0} onPress={() => setSteps((current) => move(current, index, index - 1))}><Text style={styles.move}>↑</Text></Pressable>
              <Pressable disabled={index === steps.length - 1} onPress={() => setSteps((current) => move(current, index, index + 1))}><Text style={styles.move}>↓</Text></Pressable>
              <Pressable onPress={() => setSteps((current) => current.filter((_, i) => i !== index))}><Text style={styles.deleteText}>×</Text></Pressable>
            </View>
          </View>
          <TextInput value={step} onChangeText={(value) => setSteps((current) => current.map((entry, i) => i === index ? value : entry))} placeholder="Jelaskan langkah memasak dengan singkat..." placeholderTextColor={colors.muted} multiline style={styles.stepInput} />
        </View>
      ))}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={saving ? 'Menyimpan...' : draft?.id ? '✓  Simpan perubahan' : '✓  Bagikan resep'} onPress={() => void publish()} />
    </Page>
  );
}

function move(items: string[], from: number, to: number) {
  const updated = [...items];
  const [item] = updated.splice(from, 1);
  updated.splice(to, 0, item);
  return updated;
}

const styles = StyleSheet.create({
  subtitle: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  heading: { color: colors.text, fontSize: 15, fontWeight: '900' },
  add: { color: colors.orange, fontSize: 11, fontWeight: '800' },
  editorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 47, borderRadius: 14, paddingHorizontal: 13, backgroundColor: colors.surface, color: colors.text, borderWidth: 1, borderColor: colors.line, fontSize: 13 },
  delete: { width: 35, height: 35, borderRadius: 12, backgroundColor: '#FCE4E3', alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: colors.red, fontSize: 21, fontWeight: '700' },
  stepCard: { backgroundColor: colors.surface, borderRadius: 18, padding: 13, gap: 10 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepLabel: { color: colors.purple, fontSize: 11, fontWeight: '900', backgroundColor: colors.lavender, overflow: 'hidden', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
  stepActions: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  move: { color: colors.purple, fontSize: 18, fontWeight: '800' },
  stepInput: { minHeight: 88, textAlignVertical: 'top', backgroundColor: colors.cream, borderRadius: 13, padding: 12, color: colors.text, fontSize: 13, lineHeight: 19 },
  error: { color: colors.red, fontSize: 12 },
});
