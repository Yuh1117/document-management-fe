import type { Metadata } from 'next'
import { getT } from '@/lib/getMetadata'
import AiModelPage from '@/features/admin/components/AiModelPage'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: `${t.admin.ai_models} | Admin` }
}

export default function AdminAiModelsPage() {
  return <AiModelPage />
}
