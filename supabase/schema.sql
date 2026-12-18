-- Copy dan paste ke supabase dari baris 4 - 346 -> Run
-- Copy dan paste ke supabase dari baris 350 - 387 -> Selection barisnya -> Run

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null unique
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '',
  category_id text not null references public.categories (id),
  image_url text,
  prep_time integer not null default 0 check (prep_time >= 0),
  cook_time integer not null default 0 check (cook_time >= 0),
  servings integer not null default 1 check (servings > 0),
  difficulty text not null default 'Easy' check (difficulty in ('Easy', 'Medium', 'Hard')),
  rating numeric(2, 1) not null default 0 check (rating between 0 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null check (position > 0),
  item text not null check (char_length(item) between 1 and 300),
  unique (recipe_id, position)
);

create table if not exists public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null check (position > 0),
  instruction text not null check (char_length(instruction) between 1 and 2000),
  image_url text,
  unique (recipe_id, position)
);

create table if not exists public.recipe_likes (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table if not exists public.recipe_bookmarks (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table if not exists public.recipe_comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recipes_created_at_idx on public.recipes (created_at desc);
create index if not exists recipes_category_id_idx on public.recipes (category_id);
create index if not exists recipe_ingredients_recipe_position_idx on public.recipe_ingredients (recipe_id, position);
create index if not exists recipe_steps_recipe_position_idx on public.recipe_steps (recipe_id, position);
create index if not exists recipe_comments_recipe_created_idx on public.recipe_comments (recipe_id, created_at);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into public.categories (id, name) values
  ('breakfast', 'Breakfast'),
  ('main-course', 'Main Course'),
  ('soup', 'Soup'),
  ('snack', 'Snack'),
  ('drink', 'Drink'),
  ('dessert', 'Dessert')
on conflict (id) do update set name = excluded.name;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.recipe_likes enable row level security;
alter table public.recipe_bookmarks enable row level security;
alter table public.recipe_comments enable row level security;

revoke all on public.profiles, public.categories, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_likes,
  public.recipe_bookmarks, public.recipe_comments from anon, authenticated;

grant select on public.profiles, public.categories, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_comments to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_comments to authenticated;
grant select, insert, delete on public.recipe_likes, public.recipe_bookmarks to authenticated;

drop policy if exists "Public profiles are readable" on public.profiles;
create policy "Public profiles are readable" on public.profiles
  for select to anon, authenticated using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Categories are readable" on public.categories;
create policy "Categories are readable" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Recipes are publicly readable" on public.recipes;
create policy "Recipes are publicly readable" on public.recipes
  for select to anon, authenticated using (true);
drop policy if exists "Users create own recipes" on public.recipes;
create policy "Users create own recipes" on public.recipes
  for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Users update own recipes" on public.recipes;
create policy "Users update own recipes" on public.recipes
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
drop policy if exists "Users delete own recipes" on public.recipes;
create policy "Users delete own recipes" on public.recipes
  for delete to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists "Recipe ingredients are publicly readable" on public.recipe_ingredients;
create policy "Recipe ingredients are publicly readable" on public.recipe_ingredients
  for select to anon, authenticated using (true);
drop policy if exists "Owners manage recipe ingredients" on public.recipe_ingredients;
create policy "Owners manage recipe ingredients" on public.recipe_ingredients
  for all to authenticated
  using (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ));

drop policy if exists "Recipe steps are publicly readable" on public.recipe_steps;
create policy "Recipe steps are publicly readable" on public.recipe_steps
  for select to anon, authenticated using (true);
drop policy if exists "Owners manage recipe steps" on public.recipe_steps;
create policy "Owners manage recipe steps" on public.recipe_steps
  for all to authenticated
  using (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ));

drop policy if exists "Recipe likes are publicly readable" on public.recipe_likes;
drop policy if exists "Users read own likes" on public.recipe_likes;
create policy "Users read own likes" on public.recipe_likes
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own likes" on public.recipe_likes;
create policy "Users create own likes" on public.recipe_likes
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own likes" on public.recipe_likes;
create policy "Users delete own likes" on public.recipe_likes
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users read own bookmarks" on public.recipe_bookmarks;
create policy "Users read own bookmarks" on public.recipe_bookmarks
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own bookmarks" on public.recipe_bookmarks;
create policy "Users create own bookmarks" on public.recipe_bookmarks
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own bookmarks" on public.recipe_bookmarks;
create policy "Users delete own bookmarks" on public.recipe_bookmarks
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Recipe comments are publicly readable" on public.recipe_comments;
create policy "Recipe comments are publicly readable" on public.recipe_comments
  for select to anon, authenticated using (true);
drop policy if exists "Users create own comments" on public.recipe_comments;
create policy "Users create own comments" on public.recipe_comments
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own comments" on public.recipe_comments;
create policy "Users update own comments" on public.recipe_comments
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own comments" on public.recipe_comments;
create policy "Users delete own comments" on public.recipe_comments
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.save_recipe(
  p_recipe_id uuid,
  p_title text,
  p_description text,
  p_category_id text,
  p_image_url text,
  p_prep_time integer,
  p_cook_time integer,
  p_servings integer,
  p_difficulty text,
  p_ingredients jsonb,
  p_steps jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to save a recipe.';
  end if;

  if p_recipe_id is null then
    insert into public.recipes (
      owner_id, title, description, category_id, image_url,
      prep_time, cook_time, servings, difficulty
    )
    values (
      (select auth.uid()), p_title, p_description, p_category_id, p_image_url,
      p_prep_time, p_cook_time, p_servings, p_difficulty
    )
    returning id into saved_id;
  else
    update public.recipes
    set title = p_title,
        description = p_description,
        category_id = p_category_id,
        image_url = p_image_url,
        prep_time = p_prep_time,
        cook_time = p_cook_time,
        servings = p_servings,
        difficulty = p_difficulty,
        updated_at = now()
    where id = p_recipe_id and owner_id = (select auth.uid())
    returning id into saved_id;

    if saved_id is null then
      raise exception 'Recipe not found or you do not own it.';
    end if;
  end if;

  delete from public.recipe_ingredients where recipe_id = saved_id;
  insert into public.recipe_ingredients (recipe_id, position, item)
  select saved_id, item.ordinality::integer, item.value
  from jsonb_array_elements_text(coalesce(p_ingredients, '[]'::jsonb))
    with ordinality as item(value, ordinality);

  delete from public.recipe_steps where recipe_id = saved_id;
  insert into public.recipe_steps (recipe_id, position, instruction)
  select saved_id, step.ordinality::integer, step.value
  from jsonb_array_elements_text(coalesce(p_steps, '[]'::jsonb))
    with ordinality as step(value, ordinality);

  return saved_id;
end;
$$;

create or replace function public.get_recipe_counts(p_recipe_ids uuid[])
returns table (recipe_id uuid, like_count bigint, comment_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select requested.id,
    (select count(*) from public.recipe_likes l where l.recipe_id = requested.id),
    (select count(*) from public.recipe_comments c where c.recipe_id = requested.id)
  from unnest(p_recipe_ids) as requested(id);
$$;

revoke all on function public.save_recipe(uuid, text, text, text, text, integer, integer, integer, text, jsonb, jsonb) from public, anon;
grant execute on function public.save_recipe(uuid, text, text, text, text, integer, integer, integer, text, jsonb, jsonb) to authenticated;
revoke all on function public.get_recipe_counts(uuid[]) from public;
grant execute on function public.get_recipe_counts(uuid[]) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipe-images',
  'recipe-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload recipe images to own folder" on storage.objects;
create policy "Users upload recipe images to own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users update recipe images in own folder" on storage.objects;
create policy "Users update recipe images in own folder" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users delete recipe images in own folder" on storage.objects;
create policy "Users delete recipe images in own folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Perubahan 2 

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-avatars',
  'profile-avatars',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload own profile avatar" on storage.objects;
create policy "Users upload own profile avatar" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Perubahan 3: Foto profil
-- Foto dari galeri/kamera disimpan pada path:
-- profile-avatars/{user_id}/pp-by-device/{timestamp}.{jpg|png|webp}