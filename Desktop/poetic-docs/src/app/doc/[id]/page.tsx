import EditorWrapper from '@/components/EditorWrapper'

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditorWrapper docId={id} />
}
