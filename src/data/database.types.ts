type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileRow = {
  id: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type RecipeRow = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category_id: string;
  image_url: string | null;
  prep_time: number;
  cook_time: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rating: number;
  created_at: string;
  updated_at: string;
};

export type RecipeIngredientRow = {
  id: string;
  recipe_id: string;
  position: number;
  item: string;
};

export type RecipeStepRow = {
  id: string;
  recipe_id: string;
  position: number;
  instruction: string;
  image_url: string | null;
};

export type RecipeCommentRow = {
  id: string;
  recipe_id: string;
  user_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

type RecipeInput = Omit<RecipeRow, 'id' | 'created_at' | 'updated_at' | 'rating'> & {
  id?: string;
  rating?: number;
  created_at?: string;
  updated_at?: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, Pick<ProfileRow, 'id' | 'display_name'> & Partial<ProfileRow>>;
      categories: Table<{ id: string; name: string }, { id: string; name: string }>;
      recipes: Table<RecipeRow, RecipeInput>;
      recipe_ingredients: Table<RecipeIngredientRow, Omit<RecipeIngredientRow, 'id'> & { id?: string }>;
      recipe_steps: Table<RecipeStepRow, Omit<RecipeStepRow, 'id'> & { id?: string }>;
      recipe_likes: Table<{ recipe_id: string; user_id: string; created_at: string }, { recipe_id: string; user_id: string; created_at?: string }>;
      recipe_bookmarks: Table<{ recipe_id: string; user_id: string; created_at: string }, { recipe_id: string; user_id: string; created_at?: string }>;
      recipe_comments: Table<RecipeCommentRow, Omit<RecipeCommentRow, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      get_recipe_counts: {
        Args: { p_recipe_ids: string[] };
        Returns: { recipe_id: string; like_count: number; comment_count: number }[];
      };
      save_recipe: {
        Args: {
          p_recipe_id: string | null;
          p_title: string;
          p_description: string;
          p_category_id: string;
          p_image_url: string | null;
          p_prep_time: number;
          p_cook_time: number;
          p_servings: number;
          p_difficulty: RecipeRow['difficulty'];
          p_ingredients: Json;
          p_steps: Json;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
