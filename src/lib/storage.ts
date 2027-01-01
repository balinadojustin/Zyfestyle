import { supabase } from './supabase'

/** Shrinks large photos before upload to save space and mobile data. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file
  try {
    const img = await createImageBitmap(file)
    const k = Math.min(1, 1600 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = img.width * k; c.height = img.height * k
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85))
  } catch { return file }
}
export async function uploadPhoto(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.')
  const blob = await shrink(file)
  if (blob.size > 5 * 1024 * 1024) throw new Error('That photo is over 5 MB.')
  const path = `${crypto.randomUUID()}.${blob.type.split('/')[1] || 'jpg'}`
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: blob.type })
  if (error) throw error
  return path
}
export const removePhoto = (path?: string | null) => (path ? supabase.storage.from('media').remove([path]) : Promise.resolve())
/** The bucket is private, so photos are shown through links that expire after an hour. */
export async function signedUrl(path: string) {
  const { data, error } = await supabase.storage.from('media').createSignedUrl(path, 3600)
  if (error) throw error
  return data.signedUrl
}
