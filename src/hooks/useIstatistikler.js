// İstatistik hook – oyuncu_istatistikleri view + maç istatistikleri
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useIstatistikler(filtre = 'tumu') {
  const [istatistikler, setIstatistikler] = useState([])
  const [toplamOynananMac, setToplamOynananMac] = useState(0)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata]   = useState(null)

  const getir = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)

    // Tarih filtresi hesapla
    let tarihFiltre = null
    const simdi = new Date()
    if (filtre === 'bu_ay') {
      tarihFiltre = new Date(simdi.getFullYear(), simdi.getMonth(), 1).toISOString().split('T')[0]
    } else if (filtre === 'son_3_ay') {
      tarihFiltre = new Date(simdi.getFullYear(), simdi.getMonth() - 3, 1).toISOString().split('T')[0]
    } else if (filtre === 'son_6_ay') {
      tarihFiltre = new Date(simdi.getFullYear(), simdi.getMonth() - 6, 1).toISOString().split('T')[0]
    }

    // Tüm oyuncu istatistiklerini al
    const { data: oyuncuData, error: oyuncuHata } = await supabase
      .from('oyuncu_istatistikleri')
      .select('*')
      .eq('aktif', true)
      .order('oynanan_mac', { ascending: false })

    if (oyuncuHata) {
      setHata(oyuncuHata.message)
      setYukleniyor(false)
      return
    }

    // Oynanan maç sayısını al
    let macQuery = supabase.from('maclar').select('id', { count: 'exact' }).eq('durum', 'oynandi')
    if (tarihFiltre) macQuery = macQuery.gte('tarih', tarihFiltre)
    const { count: macSayisi } = await macQuery

    setToplamOynananMac(macSayisi || 0)

    // Katılım yüzdesi hesapla
    const veri = (oyuncuData || []).map(o => ({
      ...o,
      katilim_yuzde: macSayisi > 0
        ? Math.round((o.oynanan_mac / macSayisi) * 100)
        : 0,
    }))

    setIstatistikler(veri)
    setYukleniyor(false)
  }, [filtre])

  useEffect(() => { getir() }, [getir])

  // En aktif 3 oyuncu (podium için)
  const enAktifler = istatistikler.slice(0, 3)

  // Ortalama katılım oranı
  const ortalamaKatilim = istatistikler.length > 0
    ? Math.round(istatistikler.reduce((t, o) => t + o.katilim_yuzde, 0) / istatistikler.length)
    : 0

  // En az oynayan aktif oyuncu
  const enAzOynayan = istatistikler.length > 0
    ? [...istatistikler].sort((a, b) => a.oynanan_mac - b.oynanan_mac)[0]
    : null

  return {
    istatistikler,
    enAktifler,
    toplamOynananMac,
    ortalamaKatilim,
    enAzOynayan,
    yukleniyor,
    hata,
    getir,
  }
}
