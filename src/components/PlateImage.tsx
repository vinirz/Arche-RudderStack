import { useState } from 'react'

interface PlateImageProps {
  src: string
  alt: string
  loading?: 'lazy' | 'eager'
}

/** Imagem de produto com fallback tipográfico quando a URL falha ou está vazia. */
export function PlateImage({ src, alt, loading = 'lazy' }: PlateImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <span className="plate-fallback" role="img" aria-label={alt}>
        {alt}
      </span>
    )
  }

  return <img src={src} alt={alt} loading={loading} onError={() => setFailedSrc(src)} />
}
