// Podium – ödül töreni
import { mevkiRengi } from '../../constants/mevkiler'

function isimHarfleri(ad, soyad) {
  return `${ad?.[0]||''}${soyad?.[0]||''}`.toUpperCase()
}

const KONFIG = {
  1: { renk:'var(--gold)',          parlak:'var(--gold-light)', emoji:'🥇', boyut: 80, platform: 128, glow:'rgba(212,175,55,0.35)' },
  2: { renk:'#A8B8C8',              parlak:'#C8D8E8',          emoji:'🥈', boyut: 64, platform: 96,  glow:'rgba(168,184,200,0.2)' },
  3: { renk:'#CD7F32',              parlak:'#E0A060',          emoji:'🥉', boyut: 64, platform: 72,  glow:'rgba(205,127,50,0.2)'  },
}

function PodiumKisi({ oyuncu, siralama }) {
  const k  = KONFIG[siralama]
  const mR = oyuncu ? mevkiRengi(oyuncu.mevki) : '#3D5470'
  const renk = siralama === 1 ? '#D4AF37' : siralama === 2 ? '#A8B8C8' : '#CD7F32'
  const parlak = siralama === 1 ? '#F0D060' : siralama === 2 ? '#C8D8E8' : '#E0A060'

  return (
    <div
      className="podium-item"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 8, flex: siralama === 1 ? 1.2 : 1,
      }}
    >
      {/* Emoji */}
      <span style={{
        fontSize: siralama === 1 ? 28 : 22,
        filter: `drop-shadow(0 0 8px ${k.glow})`,
      }}>
        {k.emoji}
      </span>

      {/* Avatar */}
      <div style={{
        width: k.boyut, height: k.boyut, borderRadius: '50%',
        overflow: 'hidden',
        border: `2.5px solid ${renk}`,
        boxShadow: `0 0 28px ${k.glow}, 0 0 8px ${k.glow}`,
        background: `linear-gradient(135deg, ${renk}18, ${renk}06)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {oyuncu?.foto_ic_saha ? (
          <img src={oyuncu.foto_ic_saha} style={{ width:'100%',height:'100%',objectFit:'cover' }} alt="" />
        ) : oyuncu ? (
          <span style={{
            fontFamily: 'Outfit', fontWeight: 900, fontSize: k.boyut * 0.34,
            background: `linear-gradient(135deg, ${parlak}, ${renk})`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            {isimHarfleri(oyuncu.ad, oyuncu.soyad)}
          </span>
        ) : null}
      </div>

      {/* İsim + stat */}
      {oyuncu && (
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: 'Outfit', fontWeight: 700,
            fontSize: siralama === 1 ? 15 : 13,
            color: 'var(--text-primary)',
          }}>
            {oyuncu.nickname || `${oyuncu.ad} ${oyuncu.soyad}`}
          </div>
          <div style={{
            fontSize: 12, fontWeight: 700, marginTop: 2,
            background: `linear-gradient(135deg, ${parlak}, ${renk})`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            {oyuncu.oynanan_mac} maç
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>
            ⭐ {oyuncu.reyting}
          </div>
        </div>
      )}

      {/* Platform */}
      <div style={{
        width: siralama === 1 ? 100 : 80,
        height: k.platform,
        background: `linear-gradient(180deg, ${renk}18, ${renk}06)`,
        border: `1px solid ${renk}25`,
        borderBottom: 'none',
        borderRadius: '12px 12px 0 0',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: 14,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(180deg, ${renk}10, transparent 60%)`,
        }} />
        <span style={{
          fontFamily: 'Outfit', fontWeight: 900,
          fontSize: siralama === 1 ? 32 : 24,
          background: `linear-gradient(135deg, ${parlak}, ${renk})`,
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          textShadow: 'none',
          position: 'relative', zIndex: 1,
          filter: `drop-shadow(0 0 8px ${k.glow})`,
        }}>
          {siralama}
        </span>
      </div>
    </div>
  )
}

export default function Podium({ enAktifler }) {
  const sira = [
    { oyuncu: enAktifler[1], siralama: 2 },
    { oyuncu: enAktifler[0], siralama: 1 },
    { oyuncu: enAktifler[2], siralama: 3 },
  ]

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
      gap: 8, padding: '12px 0 0',
    }}>
      {sira.map(({ oyuncu, siralama }) => (
        <PodiumKisi key={siralama} oyuncu={oyuncu} siralama={siralama} />
      ))}
    </div>
  )
}
