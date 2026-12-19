import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, Field, Page, PrimaryButton } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function LoginScreen() {
  const { signIn } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const login = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      Alert.alert('Periksa kembali', 'Masukkan email yang valid dan kata sandi minimal 6 karakter.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Login gagal. Periksa koneksi dan data akun.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <View style={styles.hero}>
        <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000&auto=format&fit=crop&q=85' }} resizeMode="cover" style={StyleSheet.absoluteFill} />
        <View style={styles.overlay} />
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" />
        <View><Text style={styles.welcome}>Selamat datang!</Text><Text style={styles.subWelcome}>Masuk ke Dapur Bersama</Text></View>
      </View>
      <Text style={styles.heading}>Masuk</Text>
      <Field label="Alamat email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" />
      <Field label="Kata sandi" value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter" secureTextEntry />
      <Pressable onPress={() => Alert.alert('Lupa kata sandi', 'Pemulihan kata sandi tersedia setelah Supabase Auth dihubungkan.')}><Text style={styles.forgot}>Lupa kata sandi?</Text></Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={saving ? 'Memeriksa akun...' : 'Masuk ke akun'} onPress={() => void login()} />
      <View style={styles.footer}><Text style={styles.footerText}>Belum bergabung? </Text><Text onPress={() => router.push('/register')} style={styles.link}>Buat akun</Text></View>
      <Text style={styles.demo}>Masuk menggunakan akun Supabase kamu.</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { height: 190, borderRadius: 24, overflow: 'hidden', flexDirection: 'row', alignItems: 'flex-end', padding: 18, gap: 12, marginBottom: 8, backgroundColor: colors.deepPurple },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(43, 16, 57, 0.6)' },
  logo: { width: 48, height: 48, padding: 5, borderRadius: 16, backgroundColor: colors.surface },
  welcome: { color: colors.white, fontSize: 22, fontWeight: '900' },
  subWelcome: { color: '#F5E9F7', fontSize: 12 },
  heading: { color: colors.text, fontSize: 23, fontWeight: '900', marginTop: 6 },
  forgot: { color: colors.purple, textAlign: 'right', fontSize: 12, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 3 },
  footerText: { color: colors.muted, fontSize: 13 },
  link: { color: colors.orange, fontSize: 13, fontWeight: '800' },
  demo: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 6 },
  error: { color: colors.red, fontSize: 12, lineHeight: 18 },
});
