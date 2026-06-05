// Sadece UI state'i tutar (modal açık/kapalı, aktif adım vb.)
// Veri state'i Supabase hook'larında yönetilir.
import { create } from 'zustand'

const useUIStore = create((set) => ({
  // Oyuncu modalı
  oyuncuModalAcik:     false,
  duzenlenecekOyuncu:  null,
  oyuncuModalAc:  (oyuncu = null) => set({ oyuncuModalAcik: true, duzenlenecekOyuncu: oyuncu }),
  oyuncuModalKapat:    () => set({ oyuncuModalAcik: false, duzenlenecekOyuncu: null }),

  // Excel import modalı
  excelModalAcik:   false,
  excelModalAc:     () => set({ excelModalAcik: true }),
  excelModalKapat:  () => set({ excelModalAcik: false }),

  // Onay modalı (silme)
  onayModalAcik:   false,
  onayMesaji:      '',
  onayCallback:    null,
  onayModalAc:     (mesaj, callback) => set({ onayModalAcik: true, onayMesaji: mesaj, onayCallback: callback }),
  onayModalKapat:  () => set({ onayModalAcik: false, onayMesaji: '', onayCallback: null }),

  // Maç wizard aktif adımı
  wizardAdim: 1,
  wizardAdimSet: (adim) => set({ wizardAdim: adim }),
  wizardSifirla: () => set({ wizardAdim: 1 }),

  // Saha görünüm toggle
  sahaGosterFoto: true,
  sahaGosterFotoToggle: () => set(s => ({ sahaGosterFoto: !s.sahaGosterFoto })),

  tekSahaGorunum: true,
  tekSahaGorunumToggle: () => set(s => ({ tekSahaGorunum: !s.tekSahaGorunum })),
}))

export default useUIStore
