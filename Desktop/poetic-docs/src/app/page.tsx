'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { nanoid } from 'nanoid'
import { getDocuments, deleteDocument, type DocMeta } from '@/lib/documents'

function formatDate(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function DocCard({ doc, onDelete }: { doc: DocMeta; onDelete: (id: string) => void }) {
  const router = useRouter()

  return (
    <div
      className="group relative cursor-pointer"
      onClick={() => router.push(`/doc/${doc.id}`)}
    >
      {/* Paper card */}
      <div
        style={{
          background: 'var(--color-parchment)',
          border: '1px solid var(--color-parchment-shadow)',
          boxShadow: '0 2px 8px rgba(26,18,10,0.08), 0 1px 2px rgba(26,18,10,0.05)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
        className="rounded-sm p-6 min-h-36 hover:[transform:translateY(-3px)] hover:[box-shadow:0_6px_20px_rgba(26,18,10,0.12),_0_2px_4px_rgba(26,18,10,0.06)]"
      >
        {/* Corner fold decoration */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 0,
            height: 0,
            borderStyle: 'solid',
            borderWidth: '0 18px 18px 0',
            borderColor: `transparent var(--color-parchment-shadow) transparent transparent`,
          }}
        />

        <h3
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '1.1rem',
            fontWeight: 500,
            color: 'var(--color-ink)',
            marginBottom: '0.5rem',
            lineHeight: 1.3,
          }}
        >
          {doc.title || 'Untitled'}
        </h3>

        {doc.preview && (
          <p
            style={{
              fontFamily: 'var(--font-garamond)',
              fontSize: '0.85rem',
              color: 'var(--color-ink-ghost)',
              fontStyle: 'italic',
              lineHeight: 1.5,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {doc.preview}
          </p>
        )}

        <p
          style={{
            fontFamily: 'var(--font-garamond)',
            fontSize: '0.75rem',
            color: 'var(--color-ink-ghost)',
            marginTop: '0.75rem',
          }}
        >
          {formatDate(doc.updatedAt)}
        </p>
      </div>

      {/* Delete button */}
      <button
        onClick={e => {
          e.stopPropagation()
          if (confirm('Consign this folio to the flames?')) {
            onDelete(doc.id)
          }
        }}
        style={{
          position: 'absolute',
          top: '0.5rem',
          left: '0.5rem',
          opacity: 0,
          transition: 'opacity 0.2s',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--color-ink-ghost)',
          fontSize: '0.75rem',
          padding: '2px 6px',
        }}
        className="group-hover:!opacity-100"
        title="Delete"
      >
        ✕
      </button>
    </div>
  )
}

export default function Home() {
  const router = useRouter()
  const [docs, setDocs] = useState<DocMeta[]>([])

  useEffect(() => {
    setDocs(getDocuments())
  }, [])

  const createDocument = useCallback(() => {
    const id = nanoid(10)
    router.push(`/doc/${id}`)
  }, [router])

  const handleDelete = useCallback((id: string) => {
    deleteDocument(id)
    setDocs(getDocuments())
  }, [])

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--color-parchment)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '4rem 2rem 6rem',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        {/* Decorative top ornament */}
        <div style={{ color: 'var(--color-gold)', fontSize: '1rem', letterSpacing: '0.8em', marginBottom: '1.5rem', opacity: 0.7 }}>
          ✦ ✦ ✦
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-cinzel)',
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: 400,
            color: 'var(--color-ink)',
            letterSpacing: '0.15em',
            marginBottom: '0.75rem',
            lineHeight: 1,
          }}
        >
          Inkwell
        </h1>

        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontStyle: 'italic',
            fontSize: '1.1rem',
            color: 'var(--color-ink-ghost)',
            letterSpacing: '0.05em',
            marginBottom: '2.5rem',
          }}
        >
          where thoughts find their form
        </p>

        {/* Ornamental divider */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '4rem', height: '1px', background: 'var(--color-parchment-shadow)' }} />
          <span style={{ color: 'var(--color-gold)', fontSize: '1rem' }}>❧</span>
          <div style={{ width: '4rem', height: '1px', background: 'var(--color-parchment-shadow)' }} />
        </div>

        {/* New document button */}
        <button
          onClick={createDocument}
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '1rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            color: 'var(--color-parchment)',
            background: 'var(--color-ink)',
            border: 'none',
            padding: '0.75rem 2.5rem',
            cursor: 'pointer',
            borderRadius: '1px',
            transition: 'background 0.2s ease, transform 0.1s ease',
            textTransform: 'uppercase',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-ink-faint)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--color-ink)')}
        >
          Begin a New Letter
        </button>
      </div>

      {/* Document grid */}
      {docs.length > 0 && (
        <div style={{ width: '100%', maxWidth: '900px' }}>
          <p
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontStyle: 'italic',
              fontSize: '0.95rem',
              color: 'var(--color-ink-ghost)',
              marginBottom: '1.5rem',
              letterSpacing: '0.05em',
            }}
          >
            Your folios
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {docs.map(doc => (
              <DocCard key={doc.id} doc={doc} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      )}

      {docs.length === 0 && (
        <p
          style={{
            fontFamily: 'var(--font-garamond)',
            fontStyle: 'italic',
            color: 'var(--color-ink-ghost)',
            fontSize: '1rem',
            marginTop: '2rem',
          }}
        >
          No folios yet. Begin your first letter above.
        </p>
      )}

      {/* Footer */}
      <div
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-garamond)',
          fontSize: '0.75rem',
          color: 'var(--color-ink-ghost)',
          letterSpacing: '0.08em',
          opacity: 0.6,
        }}
      >
        Inkwell · a poetic writing space
      </div>
    </main>
  )
}
