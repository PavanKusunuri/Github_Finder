import type { ReactNode } from 'react'
import { spotlight } from './spotlight'

interface TileProps {
  title?: string
  className?: string
  children: ReactNode
}

export function Tile({ title, className = '', children }: TileProps) {
  return (
    <section className={`tile spot reveal ${className}`} onPointerMove={spotlight}>
      {title && <h2 className="eyebrow">{title}</h2>}
      {children}
    </section>
  )
}
