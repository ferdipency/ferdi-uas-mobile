import type { ImagePickerAsset } from 'expo-image-picker';

import type { Recipe } from '@/data/app-state';
import type { RecipeCommentRow, RecipeIngredientRow, RecipeRow, RecipeStepRow } from '@/data/database.types';
import { getSupabaseClient } from '@/data/supabase';

const categoryNames: Record<string, string> = {
  breakfast: 'Breakfast',
  'main-course': 'Main Course',
  soup: 'Soup',
  snack: 'Snack',
  drink: 'Drink',
  dessert: 'Dessert',
};

const categoryIds = Object.fromEntries(
  Object.entries(categoryNames).map(([id, name]) => [name, id]),
);

export type RecipeComment = {
  id: string;
  userId: string;
  author: string;
  body: string;
  createdAt: string;
};

export async function fetchRecipes(): Promise<Recipe[]> {
  const supabase = getSupabaseClient();
  const { data: rows, error } = await supabase
    .from('recipes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  if (!rows.length) return [];

  const recipeIds = rows.map((row) => row.id);
  const ownerIds = [...new Set(rows.map((row) => row.owner_id))];
  const [profilesResult, ingredientsResult, stepsResult, countsResult] = await Promise.all([
    supabase.from('profiles').select('id, display_name').in('id', ownerIds),
    supabase.from('recipe_ingredients').select('*').in('recipe_id', recipeIds).order('position'),
    supabase.from('recipe_steps').select('*').in('recipe_id', recipeIds).order('position'),
    supabase.rpc('get_recipe_counts', { p_recipe_ids: recipeIds }),
  ]);
  if (profilesResult.error) throw profilesResult.error;
  if (ingredientsResult.error) throw ingredientsResult.error;
  if (stepsResult.error) throw stepsResult.error;
  if (countsResult.error) throw countsResult.error;

  const profiles = new Map(profilesResult.data.map((profile) => [profile.id, profile.display_name]));
  const ingredients = groupRows(ingredientsResult.data, (row) => row.recipe_id);
  const steps = groupRows(stepsResult.data, (row) => row.recipe_id);
  const likes = new Map(countsResult.data.map((row) => [row.recipe_id, row.like_count]));
  const comments = new Map(countsResult.data.map((row) => [row.recipe_id, row.comment_count]));

  return rows.map((row) => mapRecipe(row, profiles, ingredients, steps, likes, comments));
}

function mapRecipe(
  row: RecipeRow,
  profiles: Map<string, string>,
  ingredients: Map<string, RecipeIngredientRow[]>,
  steps: Map<string, RecipeStepRow[]>,
  likes: Map<string, number>,
  comments: Map<string, number>,
): Recipe {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    description: row.description,
    category: categoryNames[row.category_id] ?? row.category_id,
    image: row.image_url ?? '',
    author: profiles.get(row.owner_id) ?? 'Chef',
    prepTime: row.prep_time,
    cookTime: row.cook_time,
    servings: row.servings,
    time: row.prep_time + row.cook_time,
    difficulty: row.difficulty,
    rating: Number(row.rating).toFixed(1),
    likes: likes.get(row.id) ?? 0,
    commentCount: comments.get(row.id) ?? 0,
    ingredients: (ingredients.get(row.id) ?? []).map((item) => item.item),
    steps: (steps.get(row.id) ?? []).map((step) => step.instruction),
  };
}

function groupRows<T>(rows: T[], keyOf: (row: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = keyOf(row);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return groups;
}

export async function fetchProfile(userId: string) {
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('id, display_name, bio, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

export async function fetchUserCollections(userId: string) {
  const supabase = getSupabaseClient();
  const [favorites, likes] = await Promise.all([
    supabase.from('recipe_bookmarks').select('recipe_id').eq('user_id', userId),
    supabase.from('recipe_likes').select('recipe_id').eq('user_id', userId),
  ]);
  if (favorites.error) throw favorites.error;
  if (likes.error) throw likes.error;
  return {
    favoriteIds: favorites.data.map((row) => row.recipe_id),
    likedIds: likes.data.map((row) => row.recipe_id),
  };
}

export async function saveRecipe(recipe: Recipe, ownerId: string, imageAsset?: ImagePickerAsset | null) {
  const supabase = getSupabaseClient();
  let imageUrl = recipe.image || null;
  let uploadedPath: string | null = null;

  if (imageAsset) {
    const mimeType = imageAsset.mimeType ?? 'image/jpeg';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      throw new Error('Gunakan foto JPG, PNG, atau WEBP.');
    }
    const extension = extensionFor(imageAsset.mimeType);
    uploadedPath = `${ownerId}/${Date.now()}.${extension}`;
    const response = await fetch(imageAsset.uri);
    if (!response.ok) throw new Error('Foto tidak dapat dibaca dari perangkat.');
    const bytes = await response.arrayBuffer();
    const { error } = await supabase.storage
      .from('recipe-images')
      .upload(uploadedPath, bytes, {
        contentType: mimeType,
        upsert: false,
      });
    if (error) throw error;
    imageUrl = supabase.storage.from('recipe-images').getPublicUrl(uploadedPath).data.publicUrl;
  }

  const { data: recipeId, error } = await supabase.rpc('save_recipe', {
    p_recipe_id: recipe.id || null,
    p_title: recipe.title,
    p_description: recipe.description,
    p_category_id: categoryIds[recipe.category] ?? 'main-course',
    p_image_url: imageUrl,
    p_prep_time: recipe.prepTime,
    p_cook_time: recipe.cookTime,
    p_servings: recipe.servings,
    p_difficulty: recipe.difficulty,
    p_ingredients: recipe.ingredients,
    p_steps: recipe.steps,
  });
  if (error) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('recipe-images').remove([uploadedPath]);
      if (cleanupError) throw new Error(`${error.message} Foto yang sempat diunggah juga gagal dibersihkan: ${cleanupError.message}`);
    }
    throw error;
  }
  return recipeId;
}

function extensionFor(mimeType: string | undefined) {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

export async function deleteRecipe(recipeId: string, ownerId: string) {
  const { error } = await getSupabaseClient()
    .from('recipes')
    .delete()
    .eq('id', recipeId)
    .eq('owner_id', ownerId);
  if (error) throw error;
}

export async function setRecipeLike(recipeId: string, userId: string, active: boolean) {
  const supabase = getSupabaseClient();
  const result = active
    ? await supabase.from('recipe_likes').insert({ recipe_id: recipeId, user_id: userId })
    : await supabase.from('recipe_likes').delete().eq('recipe_id', recipeId).eq('user_id', userId);
  if (result.error) throw result.error;
}

export async function setRecipeBookmark(recipeId: string, userId: string, active: boolean) {
  const supabase = getSupabaseClient();
  const result = active
    ? await supabase.from('recipe_bookmarks').insert({ recipe_id: recipeId, user_id: userId })
    : await supabase.from('recipe_bookmarks').delete().eq('recipe_id', recipeId).eq('user_id', userId);
  if (result.error) throw result.error;
}

export async function fetchComments(recipeId: string): Promise<RecipeComment[]> {
  const supabase = getSupabaseClient();
  const { data: rows, error } = await supabase
    .from('recipe_comments')
    .select('id, recipe_id, user_id, body, created_at, updated_at')
    .eq('recipe_id', recipeId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  if (!rows.length) return [];
  const userIds = [...new Set(rows.map((comment) => comment.user_id))];
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, display_name')
    .in('id', userIds);
  if (profilesError) throw profilesError;
  const names = new Map(profiles.map((profile) => [profile.id, profile.display_name]));
  return rows.map((row: RecipeCommentRow) => ({
    id: row.id,
    userId: row.user_id,
    author: names.get(row.user_id) ?? 'Chef',
    body: row.body,
    createdAt: row.created_at,
  }));
}

export async function addRecipeComment(recipeId: string, userId: string, body: string) {
  const { error } = await getSupabaseClient()
    .from('recipe_comments')
    .insert({ recipe_id: recipeId, user_id: userId, body });
  if (error) throw error;
}

export async function updateRecipeComment(commentId: string, userId: string, body: string) {
  const { error } = await getSupabaseClient()
    .from('recipe_comments')
    .update({ body, updated_at: new Date().toISOString() })
    .eq('id', commentId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function deleteRecipeComment(commentId: string, userId: string) {
  const { error } = await getSupabaseClient()
    .from('recipe_comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', userId);
  if (error) throw error;
}

