// Wizard Adım 1 – Maç Bilgileri
export default function Adim1MacBilgi({ veri, onChange, onIleri }) {
  const guncel = (alan, deger) => onChange({ ...veri, [alan]: deger })

  const formatlar = [5, 6, 7, 8]

  const dogrula = () => {
    if (!veri.tarih) { alert('Lütfen tarih seçin'); return }
    if (!veri.saat) { alert('Lütfen saat girin'); return }
    if (!veri.format) { alert('Lütfen format seçin'); return }
    onIleri()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label className="input-label">Tarih *</label>
          <input
            type="date"
            value={veri.tarih || ''}
            onChange={e => guncel('tarih', e.target.value)}
          />
        </div>
        <div>
          <label className="input-label">Saat *</label>
          <input
            type="time"
            value={veri.saat || ''}
            onChange={e => guncel('saat', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="input-label">Konum</label>
        <input
          value={veri.konum || ''}
          onChange={e => guncel('konum', e.target.value)}
          placeholder="Örn: Yıldız Halısaha, No:12"
        />
      </div>

      {/* Format seçimi */}
      <div>
        <label className="input-label">Format *</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {formatlar.map(f => {
            const aktif = veri.format === f
            return (
              <button
                key={f}
                type="button"
                onClick={() => guncel('format', f)}
                style={{
                  padding: '18px 8px', borderRadius: 10,
                  border: `2px solid ${aktif ? 'var(--gold)' : 'var(--border-subtle)'}`,
                  background: aktif ? 'rgba(212,175,55,0.12)' : 'var(--bg-elevated)',
                  color: aktif ? 'var(--gold)' : 'var(--text-tertiary)',
                  cursor: 'pointer', transition: 'all 0.15s',
                  boxShadow: aktif ? '0 0 14px rgba(212,175,55,0.2)' : 'none',
                }}
              >
                <div style={{
                  fontFamily: 'Outfit', fontWeight: 800, fontSize: 22,
                  color: aktif ? 'var(--gold)' : 'var(--text-primary)',
                }}>
                  {f}v{f}
                </div>
                <div style={{ fontSize: 11, marginTop: 4, color: 'var(--text-tertiary)' }}>
                  {f * 2} oyuncu
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
        <button className="btn-primary" onClick={dogrula}>
          İleri →
        </button>
      </div>
    </div>
  )
}
