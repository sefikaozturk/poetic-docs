'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import Placeholder from '@tiptap/extension-placeholder'
import Typography from '@tiptap/extension-typography'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import CharacterCount from '@tiptap/extension-character-count'
import * as Y from 'yjs'
import Toolbar from './Toolbar'
import { upsertDocument, getDocument, getOrCreateUserIdentity } from '@/lib/documents'

interface EditorProps {
  docId: string
}

function readingTime(words: number): string {
  const mins = Math.ceil(words / 200)
  return mins === 1 ? '1 min' : `${mins} min`
}

function useYDoc() {
  const ref = useRef<Y.Doc | null>(null)
  if (!ref.current) ref.current = new Y.Doc()
  return ref.current
}

export default function Editor({ docId }: EditorProps) {
  const ydoc = useYDoc()
  const [title, setTitle] = useState('Untitled')
  const [collaborators, setCollaborators] = useState(1)
  const [saved, setSaved] = useState(true)
  const [shareToast, setShareToast] = useState(false)
  const [ready, setReady] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleRef = useRef(title)
  titleRef.current = title

  const editor = useEditor({
    extensions: [
      // undoRedo: false — Collaboration extension provides undo/redo via yUndoPlugin
      StarterKit.configure({ undoRedo: false }),
      Collaboration.configure({ document: ydoc }),
      Placeholder.configure({ placeholder: 'Begin your letter here…' }),
      Typography,
      Underline,
      Highlight.configure({ multicolor: false }),
      CharacterCount,
    ],
    editorProps: {
      attributes: { class: 'tiptap' },
    },
    onUpdate: ({ editor }) => {
      setSaved(false)
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        upsertDocument({
          id: docId,
          title: titleRef.current,
          createdAt: getDocument(docId)?.createdAt ?? Date.now(),
          updatedAt: Date.now(),
          preview: editor.getText().slice(0, 120).trim(),
        })
        setSaved(true)
      }, 1200)
    },
    immediatelyRender: false,
  })

  // Set up providers after mount — never during render
  useEffect(() => {
    let cleanup: (() => void) | null = null

    async function init() {
      const { IndexeddbPersistence } = await import('y-indexeddb')
      const { WebrtcProvider } = await import('y-webrtc')

      const persistence = new IndexeddbPersistence(docId, ydoc)
      const webrtc = new WebrtcProvider(`inkwell-${docId}`, ydoc, {
        signaling: ['wss://signaling.yjs.dev'],
      })

      const metaMap = ydoc.getMap('meta')

      persistence.on('synced', () => {
        setReady(true)
        const stored = metaMap.get('title') as string | undefined
        if (stored) setTitle(stored)
      })

      metaMap.observe(() => {
        const t = metaMap.get('title') as string | undefined
        if (t !== undefined) setTitle(t)
      })

      const updateCollaborators = () => {
        setCollaborators(webrtc.awareness.getStates().size)
      }
      webrtc.awareness.on('change', updateCollaborators)

      const user = getOrCreateUserIdentity()
      webrtc.awareness.setLocalStateField('user', user)

      cleanup = () => {
        webrtc.awareness.off('change', updateCollaborators)
        persistence.destroy()
        webrtc.destroy()
      }
    }

    init()
    return () => { cleanup?.() }
  }, [docId, ydoc])

  const handleTitleChange = useCallback((newTitle: string) => {
    setTitle(newTitle)
    titleRef.current = newTitle
    ydoc.getMap('meta').set('title', newTitle)
    setSaved(false)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      upsertDocument({
        id: docId,
        title: newTitle,
        createdAt: getDocument(docId)?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
        preview: editor?.getText().slice(0, 120).trim() ?? '',
      })
      setSaved(true)
    }, 1200)
  }, [docId, editor, ydoc])

  const handleShare = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href)
    setShareToast(true)
    setTimeout(() => setShareToast(false), 2500)
  }, [])

  const wordCount = editor?.storage?.characterCount?.words() ?? 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-parchment)', display: 'flex', flexDirection: 'column' }}>

      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 1.5rem', height: '3rem',
        background: 'var(--color-parchment)',
        borderBottom: '1px solid var(--color-parchment-shadow)',
      }}>
        <a
          href="/"
          style={{
            fontFamily: 'var(--font-cinzel)', fontSize: '0.85rem',
            letterSpacing: '0.15em', color: 'var(--color-ink-faint)',
            textDecoration: 'none', transition: 'color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-ink)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-ink-faint)')}
        >
          ← Inkwell
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {collaborators > 1 && (
            <span style={{
              fontFamily: 'var(--font-garamond)', fontSize: '0.8rem',
              color: 'var(--color-ink-ghost)', fontStyle: 'italic',
            }}>
              {collaborators} writers present
            </span>
          )}

          <div style={{ position: 'relative' }}>
            <button
              onClick={handleShare}
              style={{
                fontFamily: 'var(--font-cormorant)', fontSize: '0.85rem',
                letterSpacing: '0.06em', color: 'var(--color-parchment)',
                background: 'var(--color-gold)', border: 'none',
                padding: '0.3rem 1.1rem', borderRadius: '1px',
                cursor: 'pointer', transition: 'background 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-sepia)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--color-gold)')}
            >
              Share
            </button>
            {shareToast && (
              <div style={{
                position: 'absolute', top: '110%', right: 0,
                background: 'var(--color-ink)', color: 'var(--color-parchment)',
                fontFamily: 'var(--font-garamond)', fontStyle: 'italic',
                fontSize: '0.8rem', padding: '0.35rem 0.8rem',
                borderRadius: '2px', whiteSpace: 'nowrap',
                pointerEvents: 'none', zIndex: 100,
              }}>
                Link copied ✦
              </div>
            )}
          </div>
        </div>
      </nav>

      <Toolbar editor={editor} />

      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '3rem 2rem 6rem' }}>
        <div style={{ width: '100%', maxWidth: '680px' }}>

          <input
            type="text"
            value={title}
            onChange={e => handleTitleChange(e.target.value)}
            placeholder="Give your letter a title…"
            style={{
              width: '100%', background: 'transparent', border: 'none', outline: 'none',
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
              fontWeight: 400, color: 'var(--color-ink)',
              textAlign: 'center', marginBottom: '0.5rem',
              letterSpacing: '0.02em', padding: 0,
            }}
          />

          <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--color-gold)', opacity: 0.6, fontSize: '0.85rem' }}>
            ── ❧ ──
          </div>

          {!ready ? (
            <div style={{
              fontFamily: 'var(--font-garamond)', fontStyle: 'italic',
              color: 'var(--color-ink-ghost)', textAlign: 'center', padding: '3rem 0',
            }}>
              Preparing your folio…
            </div>
          ) : (
            <EditorContent editor={editor} />
          )}
        </div>
      </div>

      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.5rem 1.5rem',
        background: 'var(--color-parchment-deep)',
        borderTop: '1px solid var(--color-parchment-shadow)',
        fontFamily: 'var(--font-garamond)', fontSize: '0.78rem',
        color: 'var(--color-ink-ghost)',
      }}>
        <span style={{ fontStyle: 'italic' }}>
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
          {wordCount > 0 && ` · ${readingTime(wordCount)} read`}
        </span>
        <span>
          {saved
            ? <span style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>Saved ✦</span>
            : <span style={{ fontStyle: 'italic', opacity: 0.6 }}>Saving…</span>
          }
        </span>
      </div>
    </div>
  )
}
