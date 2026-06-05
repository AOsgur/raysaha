// Diziliş seçici dropdown bileşeni
import { DIZILIS_SECENEKLERI } from '../../constants/mevkiler'

export default function DizilisSecici({ format, deger, onChange, etiket }) {
  const secenekler = DIZILIS_SECENEKLERI[format] || []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {etiket && (
        <label className="input-label">{etiket}</label>
      )}
      <select
        value={deger}
        onChange={e => onChange(e.target.value)}
        style={{ padding: '8px 12px', fontSize: 14, width: 'auto' }}
      >
        {secenekler.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
  )
}
