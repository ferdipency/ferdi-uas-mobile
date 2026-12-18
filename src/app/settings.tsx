import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, Field, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function SettingsScreen() {
  const { signOut, changePassword, user } = useAppState();
  const [appearance, setAppearance] = useState('Terang');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submitPasswordChange = async () => {
    if (current.length < 6 || next.length < 6 || next !== confirm) {
      Alert.alert('Periksa kata sandi', 'Lengkapi kata sandi saat ini dan pastikan kata sandi baru sama (minimal 6 karakter).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      Alert.alert('Berhasil', 'Kata sandi akun telah diperbarui.');
    } catch (passwordError) {
      setError(passwordError instanceof Error ? passwordError.message : 'Kata sandi gagal diperbarui.');
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      await signOut();
      router.replace('/login');
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : 'Tidak dapat keluar dari akun.');
    }
  };

  return (
    <Page>
      <TopBar title="Pengaturan" />
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tampilan</Text>
        <View style={styles.appearance}>
          {['Terang', 'Gelap', 'Sistem'].map((item) => <Pressable key={item} onPress={() => setAppearance(item)} style={[styles.appearanceItem, appearance === item && styles.appearanceActive]}><Text style={[styles.appearanceText, appearance === item && styles.appearanceTextActive]}>{item}</Text></Pressable>)}
        </View>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ubah kata sandi</Text>
        <Field label="Kata sandi saat ini" value={current} onChangeText={setCurrent} placeholder="Kata sandi saat ini" secureTextEntry />
        <Field label="Kata sandi baru" value={next} onChangeText={setNext} placeholder="Minimal 6 karakter" secureTextEntry />
        <Field label="Konfirmasi kata sandi baru" value={confirm} onChangeText={setConfirm} placeholder="Ulangi kata sandi baru" secureTextEntry />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title={saving ? 'Menyimpan...' : 'Perbarui kata sandi'} onPress={() => void submitPasswordChange()} />
      </View>
      <View style={styles.about}>
        <View style={styles.appIcon}>
          <Image source={require('@/assets/images/icon/Home-icon.png')} style={styles.appIconImage} contentFit="contain" />
        </View>
        <View style={{ flex: 1 }}><Text style={styles.aboutTitle}>Dapur Bersama</Text><Text style={styles.aboutText}>Komunitas resep · versi 1.0.0</Text></View>
        <Text onPress={() => Alert.alert('Dapur Bersama', 'Temukan dan bagikan resep rumahan bersama komunitas.')} style={styles.info}>ⓘ</Text>
      </View>
      {user ? <PrimaryButton title="Keluar dari akun" onPress={() => void logout()} style={styles.logout} /> : <PrimaryButton title="Masuk / daftar" onPress={() => router.push('/login')} />}
    </Page>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 21, padding: 16, gap: 13 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  appearance: { flexDirection: 'row', gap: 8 },
  appearanceItem: { flex: 1, paddingVertical: 11, borderRadius: 14, alignItems: 'center', backgroundColor: colors.cream },
  appearanceActive: { backgroundColor: colors.purple },
  appearanceText: { color: colors.muted, fontWeight: '700', fontSize: 12 },
  appearanceTextActive: { color: colors.white },
  about: { backgroundColor: colors.surface, borderRadius: 19, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  appIcon: { width: 44, height: 44, backgroundColor: colors.lavender, borderRadius: 13, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  appIconImage: { width: 28, height: 28 },
  aboutTitle: { color: colors.text, fontWeight: '900', fontSize: 14 },
  aboutText: { color: colors.muted, fontSize: 11 },
  info: { color: colors.purple, fontSize: 20 },
  logout: { backgroundColor: colors.red },
  error: { color: colors.red, fontSize: 12 },
});
