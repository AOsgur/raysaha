// Excel / CSV import modalı
import { useState, useRef } from 'react'
import Modal from '../UI/Modal'
import Button from '../UI/Button'
import { useToast } from '../UI/Toast'
import { excelDosyasiOku, otomatikEslesme, satirlariDonustur } from '../../utils/excelParser'

const ALAN_SECENEKLERI = [
  { deger: '-',        etiket: '— Atla —' },
  { deger: 'ad',       etiket: 'Ad' },
  { deger: 'soyad',    etiket: 'Soyad' },
  { deger: 'nickname', etiket: 'Takma Ad' },
  { deger: 'mevki',    etiket: 'Mevki (1.)' },
  { deger: 'reyting',  etiket: 'Reyting (1.)' },
  { deger: 'mevki2',   etiket: 'Mevki (2.)' },
  { deger: 'reyting2', etiket: 'Reyting (2.)' },
  { deger: 'telefon',  etiket: 'Telefon' },
  { deger: 'notlar',   etiket: 'Notlar' },
]

export default function ExcelImport({ acik, onKapat, onAktar }) {
  const [adim, setAdim]           = useState('dosya') // 'dosya' | 'eslestir' | 'onizleme'
  const [sutunlar, setSutunlar]   = useState([])
  const [satirlar, setSatirlar]   = useState([])
  const [eslesme, setEslesme]     = useState({})
  const [yukleniyor, setYukleniyor] = useState(false)
  const inputRef = useRef()
  const { basari, hata: toastHata } = useToast()

  const dosyaSec = async (e) => {
    const dosya = e.target.files?.[0]
    if (!dosya) return
    setYukleniyor(true)
    try {
      const { sutunlar: s, satirlar: r } = await excelDosyasiOku(dosya)
      setSutunlar(s)
      setSatirlar(r)
      setEslesme(otomatikEslesme(s))
      setAdim('eslestir')
    } catch (err) {
      toastHata(err.message)
    } finally {
      setYukleniyor(false)
    }
  }

  const aktar = async () => {
    const oyuncular = satirlariDonustur(satirlar, sutunlar, eslesme)
    if (oyuncular.length === 0) {
      toastHata('İçe aktarılacak geçerli oyuncu bulunamadı')
      return
    }
    setYukleniyor(true)
    try {
      await onAktar(oyuncular)
      basari(`${oyuncular.length} oyuncu başarıyla eklendi`)
      kapatSifirla()
    } catch (err) {
      toastHata(err.message)
    } finally {
      setYukleniyor(false)
    }
  }

  const kapatSifirla = () => {
    setAdim('dosya')
    setSutunlar([])
    setSatirlar([])
    setEslesme({})
    onKapat()
  }

  const onizlenen = satirlariDonustur(satirlar.slice(0, 5), sutunlar, eslesme)
  const toplamGecerli = satirlariDonustur(satirlar, sutunlar, eslesme).length

  return (
    <Modal acik={acik} onKapat={kapatSifirla} baslik="Excel'den Oyuncu Aktar" genislik={600}>
      {/* Adım 1 – Dosya seç */}
      {adim === 'dosya' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: 48 }}>📂</div>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: 14 }}>
            Excel (.xlsx, .xls) veya CSV dosyası seçin.<br />
            İlk satır sütun başlıkları olmalıdır.
          </p>
          <Button onClick={() => inputRef.current.click()} yukleniyor={yukleniyor}>
            Dosya Seç
          </Button>
          <input
            ref={inputRef} type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: 'none' }}
            onChange={dosyaSec}
          />
        </div>
      )}

      {/* Adım 2 – Sütun eşleştirme */}
      {adim === 'eslestir' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {satirlar.length} satır okundu. Sütunları aşağıdaki alanlara eşleştirin:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sutunlar.map(sutun => (
              <div key={sutun} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
                alignItems: 'center',
                padding: '8px 12px',
                background: 'var(--bg-primary)',
                borderRadius: 8,
              }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                  "{sutun}"
                </span>
                <select
                  value={eslesme[sutun] || '-'}
                  onChange={e => setEslesme(prev => ({ ...prev, [sutun]: e.target.value }))}
                  style={{ padding: '6px 10px', fontSize: 13 }}
                >
                  {ALAN_SECENEKLERI.map(s => (
                    <option key={s.deger} value={s.deger}>{s.etiket}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Önizleme */}
          {onizlenen.length > 0 && (
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Önizleme (ilk {onizlenen.length} kayıt):
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-primary)' }}>
                      {['Ad', 'Soyad', 'Mevki', 'Reyting'].map(h => (
                        <th key={h} style={{ padding: '6px 10px', textAlign: 'left', color: 'var(--text-secondary)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {onizlenen.map((o, i) => (
                      <tr key={i} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '6px 10px', color: 'var(--text-primary)' }}>{o.ad}</td>
                        <td style={{ padding: '6px 10px', color: 'var(--text-primary)' }}>{o.soyad}</td>
                        <td style={{ padding: '6px 10px', color: 'var(--text-secondary)' }}>{o.mevki}</td>
                        <td style={{ padding: '6px 10px', color: 'var(--gold)' }}>{o.reyting}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button tip="secondary" onClick={kapatSifirla}>İptal</Button>
            <Button onClick={aktar} yukleniyor={yukleniyor} disabled={toplamGecerli === 0}>
              {toplamGecerli} Oyuncu İçe Aktar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
