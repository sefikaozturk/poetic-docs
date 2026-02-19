export interface DocMeta {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  preview: string
}

const STORAGE_KEY = 'inkwell_documents'

export function getDocuments(): DocMeta[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const docs = JSON.parse(raw) as DocMeta[]
    return docs.sort((a, b) => b.updatedAt - a.updatedAt)
  } catch {
    return []
  }
}

export function upsertDocument(doc: DocMeta): void {
  if (typeof window === 'undefined') return
  const docs = getDocuments()
  const idx = docs.findIndex(d => d.id === doc.id)
  if (idx >= 0) {
    docs[idx] = doc
  } else {
    docs.push(doc)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
}

export function deleteDocument(id: string): void {
  if (typeof window === 'undefined') return
  const docs = getDocuments().filter(d => d.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
}

export function getDocument(id: string): DocMeta | null {
  if (typeof window === 'undefined') return null
  return getDocuments().find(d => d.id === id) ?? null
}

// Literary name generator for anonymous collaborators
const NAMES = [
  'Darcy', 'Bennet', 'Woodhouse', 'Dashwood', 'Wentworth',
  'Bingley', 'Bertram', 'Knightley', 'Tilney', 'Crawford',
  'Wickham', 'Brandon', 'Willoughby', 'Collins', 'Elton',
]

const COLORS = [
  '#8B1A4A', '#2D5A3D', '#1A3A6E', '#6B3A1F', '#4A1A6B',
  '#1A5A5A', '#6B1A1A', '#2D4A1A',
]

export function getOrCreateUserIdentity() {
  const KEY = 'inkwell_user'
  if (typeof window === 'undefined') return { name: 'Reader', color: COLORS[0] }
  const stored = localStorage.getItem(KEY)
  if (stored) return JSON.parse(stored)
  const identity = {
    name: NAMES[Math.floor(Math.random() * NAMES.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }
  localStorage.setItem(KEY, JSON.stringify(identity))
  return identity
}
