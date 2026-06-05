// Oyuncu CRUD hook – Supabase oyuncu_istatistikleri view'ını kullanır
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useOyuncular() {
  const [oyuncular, setOyuncular] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata]   = useState(null)

  const getir = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)
    const { data, error } = await supabase
      .from('oyuncu_istatistikleri')
      .select('*')
      .order('reyting', { ascending: false })

    if (error) setHata(error.message)
    else       setOyuncular(data || [])
    setYukleniyor(false)
  }, [])

  useEffect(() => { getir() }, [getir])

  // Yeni oyuncu ekle
  const ekle = async (oyuncu) => {
    const { data, error } = await supabase
      .from('oyuncular')
      .insert([oyuncu])
      .select()
      .single()
    if (error) throw new Error(error.message)
    await getir()
    return data
  }

  // Oyuncu güncelle
  const guncelle = async (id, oyuncu) => {
    // View'dan gelen hesaplamalı kolonları temizle (oyuncular tablosunda yok)
    const { oynanan_mac, toplam_mac, son_mac_tarihi, ...oyuncuData } = oyuncu
    const { data, error } = await supabase
      .from('oyuncular')
      .update(oyuncuData)
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    await getir()
    return data
  }

  // Oyuncu sil
  const sil = async (id) => {
    const { error } = await supabase
      .from('oyuncular')
      .delete()
      .eq('id', id)
    if (error) throw new Error(error.message)
    await getir()
  }

  // Toplu oyuncu ekle (Excel import)
  const topluEkle = async (oyuncularListesi) => {
    const { data, error } = await supabase
      .from('oyuncular')
      .insert(oyuncularListesi)
      .select()
    if (error) throw new Error(error.message)
    await getir()
    return data
  }

  return { oyuncular, yukleniyor, hata, getir, ekle, guncelle, sil, topluEkle }
}
