// Oyuncu havuzu sayfası
import { useState } from 'react'
import OyuncuListesi from '../components/Oyuncu/OyuncuListesi'
import OyuncuForm from '../components/Oyuncu/OyuncuForm'
import ExcelImport from '../components/Oyuncu/ExcelImport'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import { useToast } from '../components/UI/Toast'
import { useOyuncular } from '../hooks/useOyuncular'
import { Plus, FileSpreadsheet, Trash2 } from 'lucide-react'

export default function Oyuncular() {
  const { oyuncular, yukleniyor, ekle, guncelle, sil, topluEkle } = useOyuncular()
  const { basari, hata: toastHata } = useToast()

  const [formAcik, setFormAcik]     = useState(false)
  const [duzenleOyuncu, setDuzenle] = useState(null)
  const [excelAcik, setExcelAcik]   = useState(false)
  const [silOnay, setSilOnay]        = useState(null)

  const formAc = (oyuncu = null) => {
    setDuzenle(oyuncu)
    setFormAcik(true)
  }

  const formKapat = () => {
    setFormAcik(false)
    setDuzenle(null)
  }

  const kaydet = async (form) => {
    if (duzenleOyuncu) {
      await guncelle(duzenleOyuncu.id, form)
    } else {
      await ekle(form)
    }
  }

  const silIslem = async () => {
    if (!silOnay) return
    try {
      await sil(silOnay.id)
      basari(`${silOnay.ad} ${silOnay.soyad} silindi`)
    } catch (err) {
      toastHata(err.message)
    } finally {
      setSilOnay(null)
    }
  }

  return (
    <div className="page-content" style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Başlık */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 28, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h1 style={{
            fontFamily: 'Outfit', fontWeight: 800, fontSize: 28,
            color: 'var(--text-primary)',
          }}>
            Oyuncu Havuzu
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>
            {oyuncular.length} oyuncu kayıtlı
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button tip="secondary" onClick={() => setExcelAcik(true)}>
            <FileSpreadsheet size={15} />
            Excel'den Aktar
          </Button>
          <Button onClick={() => formAc()}>
            <Plus size={15} />
            Oyuncu Ekle
          </Button>
        </div>
      </div>

      {/* Liste */}
      <OyuncuListesi
        oyuncular={oyuncular}
        yukleniyor={yukleniyor}
        onDuzenle={formAc}
        onSil={(o) => setSilOnay(o)}
      />

      {/* Oyuncu form modalı */}
      <OyuncuForm
        acik={formAcik}
        onKapat={formKapat}
        oyuncu={duzenleOyuncu}
        onKaydet={kaydet}
      />

      {/* Excel import modalı */}
      <ExcelImport
        acik={excelAcik}
        onKapat={() => setExcelAcik(false)}
        onAktar={topluEkle}
      />

      {/* Silme onay modalı */}
      <Modal
        acik={!!silOnay}
        onKapat={() => setSilOnay(null)}
        baslik="Oyuncuyu Sil"
        genislik={400}
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text-primary)' }}>
            {silOnay?.ad} {silOnay?.soyad}
          </strong>{' '}
          adlı oyuncuyu silmek istediğinden emin misin?
          <br />
          <span style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 4, display: 'block' }}>
            Bu işlem geri alınamaz.
          </span>
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button tip="secondary" onClick={() => setSilOnay(null)}>İptal</Button>
          <Button tip="danger" onClick={silIslem}>
            <Trash2 size={14} /> Sil
          </Button>
        </div>
      </Modal>
    </div>
  )
}
