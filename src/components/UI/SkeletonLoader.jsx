// İskelet yükleme bileşenleri
export function SkeletonBox({ genislik = '100%', yukseklik = 20, borderRadius = 6 }) {
  return (
    <div
      className="skeleton"
      style={{ width: genislik, height: yukseklik, borderRadius }}
    />
  )
}

export function OyuncuKartSkeleton() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <SkeletonBox yukseklik={160} borderRadius={0} />
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <SkeletonBox yukseklik={16} genislik="70%" />
        <SkeletonBox yukseklik={12} genislik="50%" />
        <SkeletonBox yukseklik={8} />
      </div>
    </div>
  )
}

export function MacKartSkeleton() {
  return (
    <div className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
      <SkeletonBox genislik={56} yukseklik={64} borderRadius={8} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <SkeletonBox yukseklik={16} genislik="60%" />
        <SkeletonBox yukseklik={12} genislik="40%" />
      </div>
      <SkeletonBox genislik={100} yukseklik={36} borderRadius={8} />
    </div>
  )
}

export function TabloSatirSkeleton({ satirSayisi = 5 }) {
  return (
    <>
      {Array.from({ length: satirSayisi }).map((_, i) => (
        <tr key={i}>
          {[60, 44, '100%', 80, 60, 60, 80, 80].map((g, j) => (
            <td key={j} style={{ padding: '12px 16px' }}>
              <SkeletonBox genislik={g} yukseklik={14} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}
