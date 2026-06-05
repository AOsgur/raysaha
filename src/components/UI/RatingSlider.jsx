// Reyting kaydırıcı – 0-99 arası, özgür değer girişi
export default function RatingSlider({ deger, onChange }) {
  const pct   = deger
  const renk  = pct >= 85 ? '#D4AF37' : pct >= 70 ? '#22C55E' : pct >= 50 ? '#3B82F6' : pct >= 30 ? '#F59E0B' : '#EF4444'
  const etiket = pct >= 85 ? 'Elit' : pct >= 70 ? 'İyi' : pct >= 50 ? 'Orta' : pct >= 30 ? 'Gelişiyor' : 'Acemi'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Değer + etiket */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label className="input-label" style={{ margin: 0 }}>Reyting</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Manuel giriş */}
          <input
            type="number"
            min={0}
            max={99}
            value={deger}
            onChange={e => {
              const v = Math.min(99, Math.max(0, parseInt(e.target.value) || 0))
              onChange(v)
            }}
            style={{
              width: 60, textAlign: 'center',
              padding: '4px 8px',
              fontFamily: 'Outfit', fontWeight: 800, fontSize: 22,
              color: renk,
              background: `${renk}11`,
              border: `1px solid ${renk}44`,
              borderRadius: 8,
            }}
          />
          <span style={{
            fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
            color: renk,
            background: `${renk}15`,
            border: `1px solid ${renk}30`,
            borderRadius: 99, padding: '3px 10px',
            textTransform: 'uppercase',
          }}>
            {etiket}
          </span>
        </div>
      </div>

      {/* Slider track */}
      <div style={{ position: 'relative', paddingTop: 6, paddingBottom: 6 }}>
        {/* Arka plan track */}
        <div style={{
          position: 'absolute', top: '50%', left: 0, right: 0,
          height: 6, borderRadius: 3,
          background: 'rgba(255,255,255,0.06)',
          transform: 'translateY(-50%)',
        }} />
        {/* Dolu kısım */}
        <div style={{
          position: 'absolute', top: '50%', left: 0,
          width: `${pct}%`, height: 6, borderRadius: 3,
          background: `linear-gradient(90deg, ${renk}88, ${renk})`,
          transform: 'translateY(-50%)',
          transition: 'width 0.1s, background 0.3s',
          boxShadow: `0 0 8px ${renk}66`,
        }} />
        <input
          type="range"
          min={0}
          max={99}
          step={1}
          value={deger}
          onChange={e => onChange(parseInt(e.target.value))}
          style={{
            position: 'relative', width: '100%',
            height: 20,
            appearance: 'none',
            background: 'transparent',
            cursor: 'pointer',
            outline: 'none',
          }}
        />
      </div>

      {/* 0-25-50-75-100 işaretçiler */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 10, color: 'var(--txt-3)',
        paddingLeft: 2, paddingRight: 2,
      }}>
        {[0,25,50,75,99].map(n => (
          <span key={n} style={{ color: deger >= n ? 'var(--txt-2)' : 'var(--txt-3)', transition: 'color 0.2s' }}>
            {n}
          </span>
        ))}
      </div>

      {/* Thumb custom CSS */}
      <style>{`
        input[type=range]::-webkit-slider-thumb {
          appearance: none;
          width: 20px; height: 20px;
          border-radius: 50%;
          background: ${renk};
          border: 3px solid var(--bg-card);
          box-shadow: 0 0 10px ${renk}88;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        input[type=range]::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 0 16px ${renk}aa;
        }
        input[type=range]::-moz-range-thumb {
          width: 20px; height: 20px;
          border-radius: 50%;
          background: ${renk};
          border: 3px solid var(--bg-card);
          box-shadow: 0 0 10px ${renk}88;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}
