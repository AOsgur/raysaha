// Supabase Storage'a fotoğraf yükleme yardımcısı
import { supabase } from '../lib/supabase'

const BUCKET = 'oyuncu-fotolari'

/**
 * Fotoğraf dosyasını Supabase Storage'a yükler ve public URL döner.
 * @param {File} dosya - Yüklenecek dosya
 * @param {string} oyuncuId - Oyuncunun UUID'si
 * @param {'ic_saha'|'deplasman'} tip - Fotoğraf tipi
 * @returns {Promise<string>} Public URL
 */
export async function fotoyukle(dosya, oyuncuId, tip) {
  const ext  = dosya.name.split('.').pop().toLowerCase()
  const yol  = `${oyuncuId}/${tip}_${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(yol, dosya, { upsert: true, contentType: dosya.type })

  if (error) throw new Error('Fotoğraf yüklenemedi: ' + error.message)

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(yol)
  return data.publicUrl
}

/**
 * Storage'dan dosya siler (URL'den yolu çıkarır).
 * @param {string} publicUrl - Silinecek dosyanın public URL'si
 */
export async function fotosil(publicUrl) {
  if (!publicUrl) return
  try {
    // URL'den bucket sonrası yolu çıkar
    const parca = publicUrl.split(`/${BUCKET}/`)
    if (parca.length < 2) return
    const yol = parca[1]
    await supabase.storage.from(BUCKET).remove([yol])
  } catch {
    // Sessiz başarısız – eski fotoğraf silinmese de devam et
  }
}
