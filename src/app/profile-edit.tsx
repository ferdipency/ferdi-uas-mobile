import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, Field, Page, PrimaryButton, TopBar } from '@/components/recipe-ui';
import { useAppState } from '@/data/app-state';

export default function EditProfileScreen() {
  const { profileName, profileBio, profileAvatarUrl, updateProfile } = useAppState();
  const [name, setName] = useState(profileName);
  const [bio, setBio] = useState(profileBio);
  const [imageAsset, setImageAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [builtinAvatar, setBuiltinAvatar] = useState<string | null>(
    profileAvatarUrl?.startsWith('builtin:') ? profileAvatarUrl : null,
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const builtinAvatars = [
    { id: 'builtin:default', source: require('@/assets/images/Wajah/PP Default.png') },
    { id: 'builtin:1', source: require('@/assets/images/Wajah/1.png') },
    { id: 'builtin:2', source: require('@/assets/images/Wajah/2.png') },
    { id: 'builtin:3', source: require('@/assets/images/Wajah/3.png') },
    { id: 'builtin:4', source: require('@/assets/images/Wajah/4.png') },
    { id: 'builtin:5', source: require('@/assets/images/Wajah/5.png') },
    { id: 'builtin:6', source: require('@/assets/images/Wajah/6.png') },
    { id: 'builtin:7', source: require('@/assets/images/Wajah/7.png') },
    { id: 'builtin:8', source: require('@/assets/images/Wajah/8.png') },
  ];

  const pickPhoto = async (camera: boolean) => {
    try {
      const permission = camera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(camera
          ? 'Izinkan akses kamera di pengaturan perangkat untuk mengambil foto.'
          : 'Izinkan akses galeri di pengaturan perangkat untuk memilih foto.');
        return;
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
      if (!result.canceled) {
        setImageAsset(result.assets[0]);
        setBuiltinAvatar(null);
        setError('');
      }
    } catch (pickerError) {
      setError(pickerError instanceof Error ? pickerError.message : 'Foto tidak dapat dibuka.');
    }
  };

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Nama belum diisi', 'Masukkan nama chef yang ingin ditampilkan.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile(name.trim(), bio.trim(), imageAsset, builtinAvatar);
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
      <View style={styles.avatarSection}>
        <View style={styles.previewWrap}>
          {imageAsset ? (
            <Image source={{ uri: imageAsset.uri }} style={styles.preview} contentFit="cover" />
          ) : builtinAvatar ? (
            <Image
              source={builtinAvatars.find((avatar) => avatar.id === builtinAvatar)?.source ?? builtinAvatars[0].source}
              style={styles.preview}
              contentFit="cover"
            />
          ) : profileAvatarUrl ? (
            <Image
              source={profileAvatarUrl.startsWith('builtin:')
                ? builtinAvatars.find((avatar) => avatar.id === profileAvatarUrl)?.source ?? builtinAvatars[0].source
                : { uri: profileAvatarUrl }}
              style={styles.preview}
              contentFit="cover"
            />
          ) : (
            <Image source={builtinAvatars[0].source} style={styles.preview} contentFit="cover" />
          )}
        </View>
        <View style={styles.photoActions}>
          <PrimaryButton title="Pilih dari galeri" onPress={() => void pickPhoto(false)} style={styles.photoButton} />
          <PrimaryButton title="Ambil dari kamera" onPress={() => void pickPhoto(true)} style={styles.photoButton} secondary />
        </View>
      </View>
      <Text style={styles.avatarTitle}>Atau pilih foto bawaan</Text>
      <View style={styles.avatarGrid}>
        {builtinAvatars.map((avatar) => (
          <Pressable
            key={avatar.id}
            onPress={() => {
              setBuiltinAvatar(avatar.id);
              setImageAsset(null);
              setError('');
            }}
            style={[styles.avatarChoice, builtinAvatar === avatar.id && styles.avatarChoiceActive]}
            accessibilityRole="button"
            accessibilityLabel={`Pilih foto bawaan ${avatar.id}`}>
            <Image source={avatar.source} style={styles.avatarChoiceImage} contentFit="cover" />
          </Pressable>
        ))}
      </View>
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
  avatarSection: { alignItems: 'center', gap: 12 },
  previewWrap: { width: 112, height: 112, borderRadius: 56, overflow: 'hidden', backgroundColor: colors.lavender },
  preview: { width: '100%', height: '100%' },
  photoActions: { width: '100%', flexDirection: 'row', gap: 10 },
  photoButton: { flex: 1, paddingHorizontal: 8 },
  avatarTitle: { color: colors.text, fontSize: 14, fontWeight: '800', marginBottom: -4 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  avatarChoice: { width: 66, height: 66, borderRadius: 33, borderWidth: 3, borderColor: 'transparent', overflow: 'hidden' },
  avatarChoiceActive: { borderColor: colors.purple },
  avatarChoiceImage: { width: '100%', height: '100%' },
});
