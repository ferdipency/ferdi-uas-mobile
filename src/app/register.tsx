import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ImageBackground, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, Field, Page, PrimaryButton } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function RegisterScreen() {
  const { signUp } = useAppState();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const register = async () => {
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6 || password !== confirm) {
      Alert.alert('Periksa kembali', 'Isi nama dan email dengan benar. Kata sandi minimal 6 karakter dan harus sama.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const signedIn = await signUp(name.trim(), email.trim(), password);
      if (signedIn) router.replace('/');
      else {
        Alert.alert('Periksa email', 'Akun berhasil dibuat. Konfirmasi melalui email, lalu masuk.');
        router.replace('/login');
      }
    } catch (registrationError) {
      setError(registrationError instanceof Error ? registrationError.message : 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <View style={styles.hero}>
        <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=85' }} resizeMode="cover" style={StyleSheet.absoluteFill} />
        <View style={styles.overlay} />
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" />
        <View><Text style={styles.welcome}>Gabung di dapur!</Text><Text style={styles.subWelcome}>Berbagi resep dengan semua</Text></View>
      </View>
      <Field label="Nama chef" value={name} onChangeText={setName} placeholder="Nama yang ingin ditampilkan" />
      <Field label="Alamat email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" />
      <Field label="Kata sandi" value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter" secureTextEntry />
      <Field label="Konfirmasi kata sandi" value={confirm} onChangeText={setConfirm} placeholder="Ulangi kata sandi" secureTextEntry />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={saving ? 'Membuat akun...' : 'Buat akun'} onPress={() => void register()} />
      <View style={styles.footer}><Text style={styles.footerText}>Sudah punya akun? </Text><Text onPress={() => router.push('/login')} style={styles.link}>Masuk</Text></View>
      <Text style={styles.demo}>Daftar menggunakan email dan kata sandi.</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { height: 170, borderRadius: 24, overflow: 'hidden', flexDirection: 'row', alignItems: 'flex-end', padding: 18, gap: 12, marginBottom: 2, backgroundColor: colors.deepPurple },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(43, 16, 57, 0.6)' },
  logo: { width: 48, height: 48, padding: 5, borderRadius: 16, backgroundColor: colors.surface },
  welcome: { color: colors.white, fontSize: 21, fontWeight: '900' },
  subWelcome: { color: '#F5E9F7', fontSize: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: colors.muted, fontSize: 13 },
  link: { color: colors.purple, fontSize: 13, fontWeight: '800' },
  demo: { color: colors.muted, fontSize: 10, textAlign: 'center' },
  error: { color: colors.red, fontSize: 12, lineHeight: 18 },
});
