'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { isAxiosError } from 'axios'
import { AlertCircleIcon } from 'lucide-react'
import api, { endpoints } from '@/lib/api'
import type { AiProvider } from '@/types/type'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'

const PROVIDERS: { value: AiProvider; label: string; example: string }[] = [
  { value: 'openai', label: 'OpenAI', example: 'gpt-4o-mini' },
  { value: 'ollama', label: 'Ollama', example: 'qwen2.5:3b' },
]

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  load: () => void
}

const AiModelModal = ({ open, onOpenChange, load }: Props) => {
  const { t } = useTranslation()
  const [provider, setProvider] = useState<AiProvider>('openai')
  const [modelName, setModelName] = useState('')
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setProvider('openai')
      setModelName('')
      setMsg('')
    }
  }, [open])

  const selected = PROVIDERS.find((p) => p.value === provider)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMsg('')
    try {
      setSaving(true)
      await api.post(endpoints['ai-models'], { provider, modelName: modelName.trim() })
      onOpenChange(false)
      load()
    } catch (err) {
      // A string for one problem, or a list of { field, message } for invalid fields.
      const error: string | { message: string }[] | undefined = isAxiosError(err)
        ? err.response?.data?.error
        : undefined
      if (typeof error === 'string') setMsg(error)
      else if (Array.isArray(error)) setMsg(error.map((x) => x.message).join(' '))
      else setMsg(t('validation.system_error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t('admin.ai_model_add')}</DialogTitle>
        </DialogHeader>
        {msg && (
          <Alert className="border-red-500" variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{msg}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="ai-model-provider">{t('admin.ai_model_provider')}</Label>
            <Select value={provider} onValueChange={(v: AiProvider | null) => v && setProvider(v)}>
              <SelectTrigger id="ai-model-provider" className="w-full">
                <SelectValue>{selected?.label}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PROVIDERS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ai-model-name">{t('admin.model_name')}</Label>
            <Input
              id="ai-model-name"
              value={modelName}
              maxLength={200}
              placeholder={selected?.example}
              onChange={(e) => setModelName(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">{t('admin.ai_model_check_hint')}</p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              className="bg-blue-500 dark:bg-blue-500 hover:bg-blue-500/90 dark:hover:bg-blue-500/90"
              disabled={saving || !modelName.trim()}
            >
              {saving ? <Spinner size={16} /> : t('common.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AiModelModal
