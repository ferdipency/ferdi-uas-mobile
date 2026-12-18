import type { Session, User } from '@supabase/supabase-js';
import type { ImagePickerAsset } from 'expo-image-picker';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  addRecipeComment,
  deleteRecipe as deleteRecipeRecord,
  deleteRecipeComment,
  fetchComments,
  fetchProfile,
  fetchRecipes,
  fetchUserCollections,
  RecipeComment,
  saveRecipe as saveRecipeRecord,
  setRecipeBookmark,
  setRecipeLike,
  updateRecipeComment,
} from '@/data/recipe-api';
import { getSupabaseClient, isSupabaseConfigured } from '@/data/supabase';

export type Recipe = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: string;
  image: string;
  imageAsset?: ImagePickerAsset | null;
  author: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  time: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rating: string;
  likes: number;
  commentCount: number;
  ingredients: string[];
  steps: string[];
};

type AppState = {
  recipes: Recipe[];
  draft: Recipe | null;
  setDraft: React.Dispatch<React.SetStateAction<Recipe | null>>;
  favoriteIds: string[];
  toggleFavorite: (id: string) => Promise<void>;
  likedIds: string[];
  toggleLike: (id: string) => Promise<void>;
  comments: Record<string, RecipeComment[]>;
  loadComments: (id: string) => Promise<void>;
  addComment: (id: string, value: string) => Promise<void>;
  editComment: (id: string, commentId: string, value: string) => Promise<void>;
  deleteComment: (id: string, commentId: string) => Promise<void>;
  user: User | null;
  signedIn: boolean;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  refreshRecipes: () => Promise<void>;
  retryConnection: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  saveRecipe: (recipe: Recipe, imageAsset?: ImagePickerAsset | null) => Promise<string>;
  deleteRecipe: (id: string) => Promise<void>;
  profileName: string;
  profileBio: string;
  profileAvatarUrl: string | null;
  updateProfile: (name: string, bio: string, imageAsset?: ImagePickerAsset | null, builtinAvatar?: string | null) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
};

const StateContext = createContext<AppState | null>(null);

function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';
}

function getUserRequired(user: User | null) {
  if (!user) throw new Error('Silakan masuk terlebih dahulu untuk menggunakan fitur ini.');
  return user;
}

export function AppProvider({ children }: PropsWithChildren) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [draft, setDraft] = useState<Recipe | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<string, RecipeComment[]>>({});
  const [session, setSession] = useState<Session | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(
    isSupabaseConfigured
      ? null
      : 'Supabase belum disiapkan. Ikuti langkah konfigurasi di README.md, lalu mulai ulang Expo.',
  );

  const refreshRecipes = useCallback(async () => {
    const result = await fetchRecipes();
    setRecipes(result);
  }, []);

  const hydrateSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (nextSession) {
      const [profile, collections] = await Promise.all([
        fetchProfile(nextSession.user.id),
        fetchUserCollections(nextSession.user.id),
      ]);
      setProfileName(profile.display_name);
      setProfileBio(profile.bio);
      setProfileAvatarUrl(profile.avatar_url ?? 'builtin:default');
      setFavoriteIds(collections.favoriteIds);
      setLikedIds(collections.likedIds);
    } else {
      setProfileName('');
      setProfileBio('');
      setProfileAvatarUrl(null);
      setFavoriteIds([]);
      setLikedIds([]);
    }
    await refreshRecipes();
  }, [refreshRecipes]);

  const retryConnection = useCallback(async () => {
    await hydrateSession(session);
    setError(null);
  }, [hydrateSession, session]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    const handleSession = async (nextSession: Session | null) => {
      try {
        await hydrateSession(nextSession);
        if (active) setError(null);
      } catch (sessionError) {
        if (active) setError(messageFrom(sessionError));
      } finally {
        if (active) setLoading(false);
      }
    };

    const { data: { subscription } } = getSupabaseClient().auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setTimeout(() => {
        if (active) void handleSession(nextSession);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrateSession]);

  const loadComments = useCallback(async (id: string) => {
    const result = await fetchComments(id);
    setComments((current) => ({ ...current, [id]: result }));
  }, []);

  const value = useMemo<AppState>(() => ({
    recipes,
    draft,
    setDraft,
    favoriteIds,
    toggleFavorite: async (id) => {
      const currentUser = getUserRequired(session?.user ?? null);
      const active = !favoriteIds.includes(id);
      await setRecipeBookmark(id, currentUser.id, active);
      setFavoriteIds((current) => active ? [...current, id] : current.filter((item) => item !== id));
    },
    likedIds,
    toggleLike: async (id) => {
      const currentUser = getUserRequired(session?.user ?? null);
      const active = !likedIds.includes(id);
      await setRecipeLike(id, currentUser.id, active);
      setLikedIds((current) => active ? [...current, id] : current.filter((item) => item !== id));
      setRecipes((current) => current.map((recipe) => recipe.id === id
        ? { ...recipe, likes: recipe.likes + (active ? 1 : -1) }
        : recipe));
    },
    comments,
    loadComments,
    addComment: async (id, body) => {
      const currentUser = getUserRequired(session?.user ?? null);
      await addRecipeComment(id, currentUser.id, body);
      await loadComments(id);
      setRecipes((current) => current.map((recipe) => recipe.id === id
        ? { ...recipe, commentCount: recipe.commentCount + 1 }
        : recipe));
    },
    editComment: async (id, commentId, body) => {
      const currentUser = getUserRequired(session?.user ?? null);
      await updateRecipeComment(commentId, currentUser.id, body);
      await loadComments(id);
    },
    deleteComment: async (id, commentId) => {
      const currentUser = getUserRequired(session?.user ?? null);
      await deleteRecipeComment(commentId, currentUser.id);
      await loadComments(id);
      setRecipes((current) => current.map((recipe) => recipe.id === id
        ? { ...recipe, commentCount: Math.max(0, recipe.commentCount - 1) }
        : recipe));
    },
    user: session?.user ?? null,
    signedIn: Boolean(session?.user),
    loading,
    error,
    isConfigured: isSupabaseConfigured,
    refreshRecipes,
    retryConnection,
    signIn: async (email, password) => {
      const { error: authError } = await getSupabaseClient().auth.signInWithPassword({ email, password });
      if (authError) throw authError;
    },
    signUp: async (name, email, password) => {
      const { data, error: authError } = await getSupabaseClient().auth.signUp({
        email,
        password,
        options: { data: { display_name: name } },
      });
      if (authError) throw authError;
      return Boolean(data.session);
    },
    signOut: async () => {
      const { error: authError } = await getSupabaseClient().auth.signOut();
      if (authError) throw authError;
    },
    saveRecipe: async (recipe, imageAsset) => {
      const currentUser = getUserRequired(session?.user ?? null);
      const recipeId = await saveRecipeRecord(recipe, currentUser.id, imageAsset ?? recipe.imageAsset);
      await refreshRecipes();
      return recipeId;
    },
    deleteRecipe: async (id) => {
      const currentUser = getUserRequired(session?.user ?? null);
      await deleteRecipeRecord(id, currentUser.id);
      setRecipes((current) => current.filter((recipe) => recipe.id !== id));
      setFavoriteIds((current) => current.filter((recipeId) => recipeId !== id));
      setLikedIds((current) => current.filter((recipeId) => recipeId !== id));
    },
    profileName,
    profileBio,
    profileAvatarUrl,
    updateProfile: async (name, bio, imageAsset, builtinAvatar) => {
      const currentUser = getUserRequired(session?.user ?? null);
      let avatarUrl: string | null | undefined;
      if (imageAsset) {
        const mimeType = imageAsset.mimeType ?? 'image/jpeg';
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
          throw new Error('Gunakan foto JPG, PNG, atau WEBP.');
        }
        const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
        const uploadedPath = `${currentUser.id}/pp-by-device/${Date.now()}.${extension}`;
        const response = await fetch(imageAsset.uri);
        if (!response.ok) throw new Error('Foto tidak dapat dibaca dari perangkat.');
        const bytes = await response.arrayBuffer();
        const supabase = getSupabaseClient();
        const { error: uploadError } = await supabase.storage
          .from('profile-avatars')
          .upload(uploadedPath, bytes, { contentType: mimeType, upsert: true });
        if (uploadError) throw uploadError;
        avatarUrl = supabase.storage.from('profile-avatars').getPublicUrl(uploadedPath).data.publicUrl;
      } else if (builtinAvatar) {
        avatarUrl = builtinAvatar;
      }
      const { error: profileError } = await getSupabaseClient()
        .from('profiles')
        .update({
          display_name: name,
          bio,
          ...(avatarUrl !== undefined ? { avatar_url: avatarUrl } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq('id', currentUser.id);
      if (profileError) throw profileError;
      setProfileName(name);
      setProfileBio(bio);
      if (avatarUrl !== undefined) setProfileAvatarUrl(avatarUrl);
    },
    changePassword: async (current, next) => {
      const currentUser = getUserRequired(session?.user ?? null);
      const email = currentUser.email;
      if (!email) throw new Error('Akun ini tidak memiliki alamat email untuk verifikasi.');
      const { error: verificationError } = await getSupabaseClient().auth.signInWithPassword({ email, password: current });
      if (verificationError) throw verificationError;
      const { error: updateError } = await getSupabaseClient().auth.updateUser({ password: next });
      if (updateError) throw updateError;
    },
  }), [
    comments,
    draft,
    error,
    favoriteIds,
    likedIds,
    loading,
    loadComments,
    profileBio,
    profileName,
    profileAvatarUrl,
    recipes,
    retryConnection,
    refreshRecipes,
    session,
  ]);

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useAppState() {
  const state = useContext(StateContext);
  if (!state) throw new Error('useAppState must be used inside AppProvider');
  return state;
}

