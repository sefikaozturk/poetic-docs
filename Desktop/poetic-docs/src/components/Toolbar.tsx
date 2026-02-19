'use client'

import type { Editor } from '@tiptap/react'

interface ToolbarProps {
  editor: Editor | null
}

function Btn({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void
  active?: boolean
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      onMouseDown={e => {
        e.preventDefault()
        onClick()
      }}
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '1.9rem',
        height: '1.9rem',
        borderRadius: '2px',
        border: '1px solid',
        borderColor: active ? 'var(--color-gold)' : 'transparent',
        background: active ? 'rgba(196,150,90,0.12)' : 'transparent',
        color: active ? 'var(--color-gold)' : 'var(--color-ink-faint)',
        cursor: 'pointer',
        fontSize: '0.8rem',
        fontFamily: 'var(--font-garamond)',
        fontWeight: active ? 600 : 400,
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(26,18,10,0.06)'
          e.currentTarget.style.color = 'var(--color-ink)'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = 'var(--color-ink-faint)'
        }
      }}
    >
      {children}
    </button>
  )
}

function Divider() {
  return (
    <div
      style={{
        width: '1px',
        height: '1.2rem',
        background: 'var(--color-parchment-shadow)',
        margin: '0 0.25rem',
      }}
    />
  )
}

export default function Toolbar({ editor }: ToolbarProps) {
  if (!editor) return null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '2px',
        flexWrap: 'wrap',
        padding: '0.4rem 0.6rem',
        background: 'var(--color-parchment-deep)',
        borderBottom: '1px solid var(--color-parchment-shadow)',
      }}
    >
      {/* Text style */}
      <Btn
        title="Bold"
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <strong>B</strong>
      </Btn>
      <Btn
        title="Italic"
        active={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <em>I</em>
      </Btn>
      <Btn
        title="Underline"
        active={editor.isActive('underline')}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <span style={{ textDecoration: 'underline', textUnderlineOffset: '2px', textDecorationColor: 'var(--color-gold)' }}>U</span>
      </Btn>

      <Divider />

      {/* Headings */}
      <Btn
        title="Heading 1"
        active={editor.isActive('heading', { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        H₁
      </Btn>
      <Btn
        title="Heading 2"
        active={editor.isActive('heading', { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        H₂
      </Btn>
      <Btn
        title="Heading 3"
        active={editor.isActive('heading', { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        H₃
      </Btn>

      <Divider />

      {/* Blocks */}
      <Btn
        title="Blockquote"
        active={editor.isActive('blockquote')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        "
      </Btn>
      <Btn
        title="Bullet list"
        active={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        ≡
      </Btn>
      <Btn
        title="Numbered list"
        active={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        ①
      </Btn>

      <Divider />

      {/* Highlight */}
      <Btn
        title="Highlight"
        active={editor.isActive('highlight')}
        onClick={() => editor.chain().focus().toggleHighlight().run()}
      >
        ✦
      </Btn>

      {/* Horizontal rule */}
      <Btn
        title="Ornamental divider"
        active={false}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        ─
      </Btn>

      <Divider />

      {/* Undo / Redo */}
      <Btn
        title="Undo"
        active={false}
        onClick={() => editor.chain().focus().undo().run()}
      >
        ↩
      </Btn>
      <Btn
        title="Redo"
        active={false}
        onClick={() => editor.chain().focus().redo().run()}
      >
        ↪
      </Btn>
    </div>
  )
}
