import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Avatar, colors, Page, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, comments, addComment, editComment, deleteComment, loadComments, user } = useAppState();
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const recipe = recipes.find((item) => item.id === id);
  const recipeComments = comments[id] ?? [];

  useEffect(() => {
    void loadComments(id).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Komentar gagal dimuat.'));
  }, [id, loadComments]);

  const submit = async () => {
    const value = message.trim();
    if (!value) {
      Alert.alert('Komentar kosong', 'Tulis komentar sebelum mengirim.');
      return;
    }
    if (!user) {
      router.push('/login');
      return;
    }
    setError('');
    try {
      if (editingId === null) await addComment(id, value);
      else await editComment(id, editingId, value);
      setMessage('');
      setEditingId(null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Komentar gagal disimpan.');
    }
  };

  const removeComment = (commentId: string) => {
    Alert.alert('Hapus komentar?', 'Komentar ini akan dihapus permanen.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void deleteComment(id, commentId).catch((deleteError: unknown) => {
            setError(deleteError instanceof Error ? deleteError.message : 'Komentar gagal dihapus.');
          });
        },
      },
    ]);
  };

  return (
    <Page>
      <TopBar title={`Komentar (${recipeComments.length})`} />
      <Text style={styles.recipeName}>{recipe?.title ?? 'Resep'}</Text>
      {recipeComments.length ? recipeComments.map((comment, index) => (
        <View key={comment.id} style={styles.comment}>
        <Avatar label={comment.author} size={38} />
          <View style={styles.commentBody}>
          <View style={styles.commentHead}><Text style={styles.name}>{comment.author}</Text><Text style={styles.time}>{new Date(comment.createdAt).toLocaleDateString()}</Text></View>
          <Text style={styles.text}>{comment.body}</Text>
          {comment.userId === user?.id ? (
              <View style={styles.commentActions}>
              <Pressable onPress={() => { setEditingId(comment.id); setMessage(comment.body); }}><Text style={styles.action}>Ubah</Text></Pressable>
              <Pressable onPress={() => removeComment(comment.id)}><Text style={[styles.action, styles.delete]}>Hapus</Text></Pressable>
              </View>
            ) : null}
          </View>
        </View>
      )) : (
        <View style={styles.empty}>
          <Text style={styles.emptyGlyph}>☏</Text>
          <Text style={styles.emptyTitle}>Belum ada komentar</Text>
          <Text style={styles.emptyText}>Jadilah yang pertama berbagi tips untuk resep ini.</Text>
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {user ? (
        <View style={styles.composer}>
          <TextInput value={message} onChangeText={setMessage} placeholder={editingId === null ? 'Bagikan tips atau ulasan...' : 'Ubah komentarmu...'} placeholderTextColor={colors.muted} style={styles.input} />
          <Pressable onPress={() => void submit()} style={styles.send}><Text style={styles.sendText}>{editingId === null ? '➤' : '✓'}</Text></Pressable>
        </View>
      ) : <Text onPress={() => router.push('/login')} style={styles.signIn}>Masuk untuk menulis komentar</Text>}
    </Page>
  );
}

const styles = StyleSheet.create({
  recipeName: { color: colors.muted, fontSize: 13, marginTop: -10 },
  comment: { flexDirection: 'row', gap: 11, padding: 14, backgroundColor: colors.surface, borderRadius: 17 },
  commentBody: { flex: 1, gap: 7 },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { color: colors.text, fontSize: 13, fontWeight: '800' },
  time: { color: colors.muted, fontSize: 10 },
  text: { color: colors.text, fontSize: 13, lineHeight: 19 },
  commentActions: { flexDirection: 'row', gap: 14 },
  action: { color: colors.purple, fontSize: 11, fontWeight: '800' },
  delete: { color: colors.red },
  empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, gap: 10, minHeight: 300 },
  emptyGlyph: { fontSize: 42, color: colors.purple },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  emptyText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 'auto', padding: 8, backgroundColor: colors.surface, borderRadius: 18 },
  input: { flex: 1, paddingHorizontal: 12, color: colors.text, minHeight: 42, fontSize: 13 },
  send: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purple },
  sendText: { color: colors.white, fontSize: 18, fontWeight: '800' },
  error: { color: colors.red, fontSize: 12 },
  signIn: { color: colors.purple, backgroundColor: colors.surface, borderRadius: 16, padding: 14, textAlign: 'center', fontWeight: '800' },
});
