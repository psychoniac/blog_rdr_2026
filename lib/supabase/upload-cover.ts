import { createClient } from '../../lib/supabase/client'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_SIZE_BYTES = 5 * 1024 * 1024

export async function uploadPostCover(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format non supporté (JPG, PNG, WebP ou AVIF uniquement).')
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("L'image dépasse la limite de 5 Mo.")
  }

  const supabase = createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Session expirée : reconnectez-vous pour envoyer une image.')
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

  const filePath = `${user.id}/${Date.now()}-${safeBaseName || 'cover'}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('post-covers')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    throw new Error(uploadError.message)
  }

  const { data } = supabase.storage.from('post-covers').getPublicUrl(filePath)
  return data.publicUrl
}