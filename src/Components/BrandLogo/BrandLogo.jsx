import React from 'react'

function BrandLogo({ size = 'md' }) {
  const boxSize = size === 'sm' ? 38 : 44
  const fontSize = size === 'sm' ? '1.15rem' : '1.35rem'

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize,
        letterSpacing: '-0.3px',
        color: '#111418',
        textTransform: 'uppercase'
      }}
    >
      <span
        style={{
          width: boxSize,
          height: boxSize,
          background: '#FFFFFF',
          border: '1px solid #D8DDE3',
          borderRadius: '10px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '2px',
          flexShrink: 0,
          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.05)'
        }}
      >
        <img
          src='/images/icono-reciclaje.png'
          alt='Metales Reciclaje'
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      </span>
      <span>Metales Reciclaje</span>
    </span>
  )
}

export default BrandLogo
