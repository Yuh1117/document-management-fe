'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api, { endpoints } from '@/lib/api'
import { formatTime } from '@/lib/format'
import type { AiFeature, IAiModel } from '@/types/type'
import AiModelModal from '@/features/admin/components/ai-model/AiModelModal'
import DeleteModal from '@/features/admin/components/DeleteModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const FEATURES: { key: AiFeature; label: string; hint: string }[] = [
  {
    key: 'SUMMARIZE',
    label: 'admin.ai_model_summarize',
    hint: 'admin.ai_model_summarize_hint',
  },
  { key: 'CHAT', label: 'admin.ai_model_chat', hint: 'admin.ai_model_chat_hint' },
]

const modelLabel = (m: IAiModel) => `${m.provider}/${m.modelName}`

const AiModelPage = () => {
  const { t } = useTranslation()
  const [models, setModels] = useState<IAiModel[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [assigning, setAssigning] = useState<AiFeature | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setFailed(false)
      const res = await api.get(endpoints['ai-models'])
      setModels(res.data.data as IAiModel[])
    } catch (err) {
      console.error('Failed to load AI models', err)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const assign = async (feature: AiFeature, modelId: string) => {
    try {
      setAssigning(feature)
      await api.put(endpoints['ai-models-assignment'](feature), { modelId })
      toast.success(t('admin.ai_model_assign_success'))
      await load()
    } catch (err) {
      console.error('Failed to assign AI model', err)
      toast.error(t('admin.ai_model_assign_failed'))
    } finally {
      setAssigning(null)
    }
  }

  return (
    <div className="px-4">
      <header className="flex h-16 shrink-0 items-center gap-2">
        <span>{t('admin.ai_models')}</span>
      </header>
      <div className="mx-5 space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          {FEATURES.map(({ key, label, hint }) => {
            const current = models.find((m) => m.features.includes(key))
            return (
              <div key={key} className="border rounded-xl p-5 shadow-xs">
                <Label htmlFor={`ai-model-${key}`} className="mb-3">
                  {t(label)}
                </Label>
                <Select
                  value={current?.id ?? ''}
                  onValueChange={(v: string | null) => {
                    if (v && v !== current?.id) assign(key, v)
                  }}
                  disabled={assigning !== null || models.length === 0}
                >
                  <SelectTrigger id={`ai-model-${key}`} className="w-full">
                    <SelectValue>
                      {current ? modelLabel(current) : t('admin.ai_model_select')}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {modelLabel(m)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-2 text-sm text-muted-foreground">{t(hint)}</p>
                {!loading && !failed && !current && (
                  <p className="mt-1 text-sm text-destructive">{t('admin.ai_model_unassigned')}</p>
                )}
              </div>
            )
          })}
        </div>

        <div className="border rounded-xl p-5 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <span className="font-medium">{t('admin.ai_model_list')}</span>
            <Button
              className="bg-blue-500 dark:bg-blue-500 hover:bg-blue-500/90 dark:hover:bg-blue-500/90"
              onClick={() => setShowModal(true)}
            >
              <Plus strokeWidth={3} /> {t('admin.add_new')}
            </Button>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.model_name')}</TableHead>
                <TableHead>{t('admin.ai_model_provider')}</TableHead>
                <TableHead>{t('admin.ai_model_used_for')}</TableHead>
                <TableHead>{t('admin.created_at')}</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && models.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="flex justify-center items-center py-10">
                      <Spinner size={28} />
                    </div>
                  </TableCell>
                </TableRow>
              ) : failed || models.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className={`text-center text-sm py-10 ${failed ? 'text-destructive' : 'text-muted-foreground'}`}
                  >
                    {t(failed ? 'admin.ai_model_load_failed' : 'admin.no_models')}
                  </TableCell>
                </TableRow>
              ) : (
                models.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.modelName}</TableCell>
                    <TableCell>{m.provider}</TableCell>
                    <TableCell>
                      {FEATURES.filter((f) => m.features.includes(f.key)).map((f) => (
                        <Badge key={f.key} className="me-1 bg-green-600">
                          {t(f.label)}
                        </Badge>
                      ))}
                    </TableCell>
                    <TableCell>{formatTime(m.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-500/50"
                        aria-label={t('admin.delete')}
                        title={
                          m.features.length > 0 ? t('admin.ai_model_in_use') : t('admin.delete')
                        }
                        disabled={m.features.length > 0}
                        onClick={() => setDeletingId(m.id)}
                      >
                        <Trash2 />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <AiModelModal open={showModal} onOpenChange={setShowModal} load={load} />
      <DeleteModal
        open={!!deletingId}
        deletingId={deletingId}
        onCancel={() => setDeletingId(null)}
        name={models.find((m) => m.id === deletingId)?.modelName ?? ''}
        load={load}
        endpoint={endpoints['ai-models-detail']}
      />
    </div>
  )
}

export default AiModelPage
