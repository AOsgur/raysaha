// Maç CRUD hook – maclar tablosu
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useMaclar() {
  const [maclar, setMaclar] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata]   = useState(null)

  const getir = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)
    const { data, error } = await supabase
      .from('maclar')
      .select('*')
      .order('tarih', { ascending: false })
      .order('saat', { ascending: false })

    if (error) setHata(error.message)
    else       setMaclar(data || [])
    setYukleniyor(false)
  }, [])

  useEffect(() => { getir() }, [getir])

  // Yeni maç ekle
  const ekle = async (mac) => {
    const { data, error } = await supabase
      .from('maclar')
      .insert([mac])
      .select()
      .single()
    if (error) throw new Error(error.message)
    await getir()
    return data
  }

  // Maç güncelle
  const guncelle = async (id, mac) => {
    const { data, error } = await supabase
      .from('maclar')
      .update(mac)
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    await getir()
    return data
  }

  // Maç sil
  const sil = async (id) => {
    const { error } = await supabase
      .from('maclar')
      .delete()
      .eq('id', id)
    if (error) throw new Error(error.message)
    await getir()
  }

  // Tek maç + oyuncuları getir
  const getMacDetay = async (id) => {
    const [macRes, oyuncuRes] = await Promise.all([
      supabase.from('maclar').select('*').eq('id', id).single(),
      supabase.from('mac_oyunculari').select('*, oyuncu:oyuncular(*)').eq('mac_id', id),
    ])
    if (macRes.error)    throw new Error(macRes.error.message)
    if (oyuncuRes.error) throw new Error(oyuncuRes.error.message)
    return { mac: macRes.data, macOyunculari: oyuncuRes.data || [] }
  }

  // Maç oyuncularını kaydet (önce sil, sonra ekle)
  const macOyunculariniKaydet = async (macId, takimA, takimB, yedekler) => {
    // Önce mevcut kayıtları sil
    const { error: silHata } = await supabase
      .from('mac_oyunculari')
      .delete()
      .eq('mac_id', macId)
    if (silHata) throw new Error(silHata.message)

    // Yeni kayıtları oluştur
    const kayitlar = [
      ...takimA.map(o => ({
        mac_id: macId,
        oyuncu_id: o.id,
        takim: 'A',
        pozisyon_x: o.pozisyon_x ?? null,
        pozisyon_y: o.pozisyon_y ?? null,
        mevki_mac: o.mevkiOynanan || o.mevki,
      })),
      ...takimB.map(o => ({
        mac_id: macId,
        oyuncu_id: o.id,
        takim: 'B',
        pozisyon_x: o.pozisyon_x ?? null,
        pozisyon_y: o.pozisyon_y ?? null,
        mevki_mac: o.mevkiOynanan || o.mevki,
      })),
      ...yedekler.map(o => ({
        mac_id: macId,
        oyuncu_id: o.id,
        takim: 'yedek',
        pozisyon_x: 50,
        pozisyon_y: 50,
        mevki_mac: o.mevkiOynanan || o.mevki,
      })),
    ]

    const { error } = await supabase.from('mac_oyunculari').insert(kayitlar)
    if (error) throw new Error(error.message)
  }

  return { maclar, yukleniyor, hata, getir, ekle, guncelle, sil, getMacDetay, macOyunculariniKaydet }
}
