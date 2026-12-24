'use server'
import { revalidatePath } from 'next/cache'
import { createClient as createBrowserLikeOrReuse } from '../../lib/supabase/server'

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function createPostAction(
  _prevState: { error?: string; success?: string },
  formData: FormData
) {
  const supabase = await createBrowserLikeOrReuse()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Vous devez être connecté pour créer un article.' }
  }

  const title = String(formData.get('title') ?? '').trim()
  const rawSlug = String(formData.get('slug') ?? '').trim()
  const excerpt = String(formData.get('excerpt') ?? '').trim() || null
  const content = String(formData.get('content') ?? '').trim()
  const coverImageUrl = String(formData.get('cover_image_url') ?? '').trim() || null
  const status = formData.get('status') === 'published' ? 'published' : 'draft'

  if (!title || !content) {
    return { error: 'Le titre et le contenu sont obligatoires.' }
  }

  const slug = slugify(rawSlug || title)
  if (!slug) {
    return { error: 'Impossible de générer un slug valide.' }
  }

  const { error } = await supabase.from('posts').insert({
    title,
    slug,
    excerpt,
    content,
    cover_image_url: coverImageUrl,
    status,
  })

  if (error) {
    return {
      error:
        error.code === '23505'
          ? 'Ce slug est déjà utilisé par un autre article.'
          : error.message,
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  revalidatePath('/blog')
  if (status === 'published') {
    revalidatePath(`/blog/${slug}`)
  }

  return {
    success:
      status === 'published'
        ? 'Article publié avec succès.'
        : 'Brouillon enregistré avec succès.',
  }
}

export type PostMutationState = {
  error?: string
  success?: string
}

function extractCoverStoragePath(coverUrl: string | null, userId: string): string | null {
  if (!coverUrl) return null
  const marker = '/object/public/post-covers/'
  const idx = coverUrl.indexOf(marker)
  if (idx === -1) return null

  const storagePath = decodeURIComponent(coverUrl.slice(idx + marker.length).split('?')[0])
  // Sécurité : ne toucher qu'aux fichiers situés dans le dossier de l'auteur
  if (!storagePath.startsWith(`${userId}/`)) return null
  return storagePath
}

export async function updatePostAction(
  postId: string,
  _prevState: PostMutationState,
  formData: FormData
): Promise<PostMutationState> {
  const supabase = await createBrowserLikeOrReuse()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Vous devez être connecté pour modifier un article.' }
  }

  const title = String(formData.get('title') ?? '').trim()
  const rawSlug = String(formData.get('slug') ?? '').trim()
  const excerpt = String(formData.get('excerpt') ?? '').trim() || null
  const content = String(formData.get('content') ?? '').trim()
  const coverImageUrl = String(formData.get('cover_image_url') ?? '').trim() || null
  const status = formData.get('status') === 'published' ? 'published' : 'draft'

  if (!title || !content) {
    return { error: 'Le titre et le contenu sont obligatoires.' }
  }

  const slug = slugify(rawSlug || title)
  if (!slug) {
    return { error: 'Impossible de générer un slug valide.' }
  }

  // Récupère l'ancien slug / couverture pour revalidation et nettoyage éventuel
  const { data: existing, error: fetchError } = await supabase
    .from('posts')
    .select('id, slug, cover_image_url')
    .eq('id', postId)
    .eq('author_id', user.id)
    .single()

  if (fetchError || !existing) {
    return { error: 'Article introuvable ou accès refusé.' }
  }

  const { error: updateError } = await supabase
    .from('posts')
    .update({
      title,
      slug,
      excerpt,
      content,
      cover_image_url: coverImageUrl,
      status,
    })
    .eq('id', postId)
    .eq('author_id', user.id)

  if (updateError) {
    if (updateError.code === '23505') {
      return { error: 'Ce slug est déjà utilisé par un autre article.' }
    }
    return { error: updateError.message }
  }

  // Si l'ancienne couverture a été remplacée ou retirée, on supprime l'ancien fichier
  const oldPath = extractCoverStoragePath(existing.cover_image_url, user.id)
  const newPath = extractCoverStoragePath(coverImageUrl, user.id)
  if (oldPath && oldPath !== newPath) {
    await supabase.storage.from('post-covers').remove([oldPath])
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  revalidatePath('/blog')
  revalidatePath(`/blog/${existing.slug}`)
  revalidatePath(`/blog/${slug}`)

  return { success: 'Article mis à jour.' }
}

export async function togglePostStatusAction(
  postId: string,
  currentStatus: 'draft' | 'published'
): Promise<PostMutationState> {
  const supabase = await createBrowserLikeOrReuse()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Authentification requise.' }
  }

  const nextStatus = currentStatus === 'published' ? 'draft' : 'published'

  const { data: updated, error } = await supabase
    .from('posts')
    .update({ status: nextStatus })
    .eq('id', postId)
    .eq('author_id', user.id)
    .select('slug')
    .single()

  if (error || !updated) {
    return { error: error?.message ?? 'Impossible de changer le statut.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  revalidatePath('/blog')
  revalidatePath(`/blog/${updated.slug}`)

  return {
    success: nextStatus === 'published' ? 'Article publié.' : 'Article repassé en brouillon.',
  }
}

export async function deletePostAction(postId: string): Promise<PostMutationState> {
  const supabase = await createBrowserLikeOrReuse()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Authentification requise.' }
  }

  const { data: post, error: fetchError } = await supabase
    .from('posts')
    .select('id, slug, cover_image_url')
    .eq('id', postId)
    .eq('author_id', user.id)
    .single()

  if (fetchError || !post) {
    return { error: 'Article introuvable ou accès refusé.' }
  }

  const { error: deleteError } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('author_id', user.id)

  if (deleteError) {
    return { error: deleteError.message }
  }

  const coverPath = extractCoverStoragePath(post.cover_image_url, user.id)
  if (coverPath) {
    await supabase.storage.from('post-covers').remove([coverPath])
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  revalidatePath('/blog')
  revalidatePath(`/blog/${post.slug}`)

  return { success: 'Article supprimé.' }
}


