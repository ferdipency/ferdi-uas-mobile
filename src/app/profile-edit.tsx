import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { colors, Field, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function EditProfileScreen() {
  const { profileName, profileBio, updateProfile } = useAppState();
  const [name, setName] = useState(profileName);
  const [bio, setBio] = useState(profileBio);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Nama belum diisi', 'Masukkan nama chef yang ingin ditampilkan.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile(name.trim(), bio.trim());
      router.back();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Profil gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <TopBar title="Edit Profil" />
      <Text style={styles.helper}>Perkenalkan dirimu kepada komunitas Dapur Bersama.</Text>
      <Field label="Nama chef" value={name} onChangeText={setName} placeholder="Nama tampilan" maxLength={40} />
      <Field label="Bio" value={bio} onChangeText={setBio} placeholder="Ceritakan sedikit tentang dirimu" multiline maxLength={160} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={saving ? 'Menyimpan...' : 'Simpan profil'} onPress={() => void save()} />
    </Page>
  );
}

const styles = StyleSheet.create({
  helper: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  error: { color: colors.red, fontSize: 12 },
});
