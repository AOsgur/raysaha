// Oyuncu ekleme / düzenleme formu (modal içinde)
import { useState, useRef } from 'react'
import Modal from '../UI/Modal'
import RatingSlider from '../UI/RatingSlider'
import Button from '../UI/Button'
import { useToast } from '../UI/Toast'
import { fotoyukle } from '../../utils/fotoUpload'
import { MEVKILER, mevkiRengi } from '../../constants/mevkiler'

const BOS_FORM = {
  ad: '', soyad: '', nickname: '',
  mevki: '', mevki_detay: '',
  reyting: 60,
  foto_ic_saha: '', foto_deplasman: '',
  telefon: '', notlar: '',
}

function FotoUpload({ etiket, url, onUrl, oyuncuId, tip }) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const inputRef = useRef()
  const { hata: toastHata } = useToast()

  const dosyaSec = async (e) => {
    const dosya = e.target.files?.[0]
    if (!dosya) return
    setYukleniyor(true)
    try {
      const geciciId = oyuncuId || 'gecici_' + Date.now()
      const publicUrl = await fotoyukle(dosya, geciciId, tip)
      onUrl(publicUrl)
    } catch (err) {
      toastHata(err.message)
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {etiket}
      </label>
      {url ? (
        <div style={{ position: 'relative', width: 80, height: 80 }}>
          <img src={url} alt="Önizleme"
            style={{ width: 80, height: 80, borderRadius: 10, objectFit: 'cover', border: '2px solid var(--border-green)' }} />
          <button
            type="button"
            onClick={() => onUrl('')}
            style={{
              position: 'absolute', top: -6, right: -6,
              width: 22, height: 22, borderRadius: '50%',
              background: 'var(--red)', border: 'none', color: '#FFF',
              fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}
          >✕</button>
        </div>
      ) : (
        <div
          onClick={() => !yukleniyor && inputRef.current.click()}
          style={{
            border: '1.5px dashed var(--border-s)',
            borderRadius: 10, padding: '14px 12px',
            textAlign: 'center', cursor: 'pointer',
            color: 'var(--txt-3)', fontSize: 13,
            transition: 'border-color 0.2s, color 0.2s',
            background: 'var(--bg-surface)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green)'; e.currentTarget.style.color = 'var(--green)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-s)'; e.currentTarget.style.color = 'var(--txt-3)' }}
        >
          {yukleniyor ? '⏳ Yükleniyor…' : '📷 Fotoğraf Yükle'}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={dosyaSec}
      />
    </div>
  )
}

export default function OyuncuForm({ acik, onKapat, oyuncu, onKaydet }) {
  const [form, setForm] = useState(oyuncu ? { ...oyuncu } : { ...BOS_FORM })
  const [yukleniyor, setYukleniyor] = useState(false)
  const { basari, hata: toastHata } = useToast()

  const prevAcik = useRef(false)
  if (acik !== prevAcik.current) {
    prevAcik.current = acik
    if (acik) {
      setForm(oyuncu ? { ...BOS_FORM, ...oyuncu } : { ...BOS_FORM })
    }
  }

  const guncelle = (alan, deger) => setForm(f => ({ ...f, [alan]: deger }))

  const kaydet = async (e) => {
    e.preventDefault()
    if (!form.ad.trim()) { toastHata('Ad zorunludur'); return }
    if (!form.soyad.trim()) { toastHata('Soyad zorunludur'); return }
    if (!form.mevki) { toastHata('Mevki seçiniz'); return }
    setYukleniyor(true)
    try {
      await onKaydet(form)
      basari(oyuncu ? 'Oyuncu güncellendi' : 'Oyuncu eklendi')
      onKapat()
    } catch (err) {
      toastHata(err.message)
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <Modal
      acik={acik}
      onKapat={onKapat}
      baslik={oyuncu ? 'Oyuncu Düzenle' : 'Yeni Oyuncu Ekle'}
      genislik={560}
    >
      <form onSubmit={kaydet}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Ad / Soyad */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Ad *</label>
              <input value={form.ad} onChange={e => guncelle('ad', e.target.value)}
                placeholder="Örn: Ahmet" autoFocus />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Soyad *</label>
              <input value={form.soyad} onChange={e => guncelle('soyad', e.target.value)}
                placeholder="Örn: Yılmaz" />
            </div>
          </div>

          {/* Nickname */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Takma Ad <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(opsiyonel)</span></label>
            <input value={form.nickname || ''} onChange={e => guncelle('nickname', e.target.value)}
              placeholder="Örn: Rüzgar" />
          </div>

          {/* Mevki seçici */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Mevki *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
              {MEVKILER.map(m => (
                <button
                  key={m.deger} type="button"
                  onClick={() => guncelle('mevki', m.deger)}
                  style={{
                    padding: '10px 8px', borderRadius: 10, cursor: 'pointer',
                    border: `1.5px solid ${form.mevki === m.deger ? m.renk : 'var(--border)'}`,
                    background: form.mevki === m.deger ? `${m.renk}1A` : 'var(--bg-surface)',
                    color: form.mevki === m.deger ? m.renk : 'var(--txt-3)',
                    fontWeight: 700, fontSize: 12,
                    transition: 'all 0.15s',
                    boxShadow: form.mevki === m.deger ? `0 0 12px ${m.renk}22` : 'none',
                  }}
                >
                  {m.etiket}
                </button>
              ))}
            </div>
          </div>

          {/* Mevki detay */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Mevki Detay <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(opsiyonel)</span></label>
            <input value={form.mevki_detay || ''} onChange={e => guncelle('mevki_detay', e.target.value)}
              placeholder="Örn: stoper, sol bek, 10 numara…" />
          </div>

          {/* Reyting */}
          <RatingSlider
            deger={form.reyting}
            onChange={val => guncelle('reyting', val)}
          />

          {/* Fotoğraflar */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Forma Fotoğrafları</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FotoUpload
                etiket="İç Saha"
                url={form.foto_ic_saha || ''}
                onUrl={url => guncelle('foto_ic_saha', url)}
                oyuncuId={oyuncu?.id}
                tip="ic_saha"
              />
              <FotoUpload
                etiket="Deplasman"
                url={form.foto_deplasman || ''}
                onUrl={url => guncelle('foto_deplasman', url)}
                oyuncuId={oyuncu?.id}
                tip="deplasman"
              />
            </div>
          </div>

          {/* Telefon */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Telefon <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(opsiyonel)</span></label>
            <input type="tel" value={form.telefon || ''}
              onChange={e => guncelle('telefon', e.target.value)}
              placeholder="Örn: 0555 123 45 67" />
          </div>

          {/* Notlar */}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Notlar <span style={{ color: 'var(--txt-3)', fontWeight: 400 }}>(opsiyonel)</span></label>
            <textarea
              value={form.notlar || ''}
              onChange={e => guncelle('notlar', e.target.value)}
              placeholder="Yaralanma geçmişi, özel durumlar…"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Butonlar */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
            <Button tip="secondary" onClick={onKapat}>İptal</Button>
            <Button type="submit" yukleniyor={yukleniyor}>
              {oyuncu ? 'Güncelle' : 'Kaydet'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
