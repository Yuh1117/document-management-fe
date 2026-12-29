'use client'

import { useEffect, useState } from 'react'
import api, { endpoints } from '@/lib/api'
import type { ISummaryFeedbackModelStats } from '@/types/type'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const SummaryFeedbackAdminPage = () => {
  const { t } = useTranslation()
  const [stats, setStats] = useState<ISummaryFeedbackModelStats[]>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    try {
      setLoading(true)
      const res = await api.get(endpoints['summary-feedback-stats'])
      setStats(res.data.data as ISummaryFeedbackModelStats[])
    } catch (err) {
      console.error('Failed to load feedback stats', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center justify-between gap-2 px-4 w-full">
          <span>{t('admin.feedback_page_title')}</span>
        </div>
      </header>
      <div className="p-4 space-y-6">
        <div className="border rounded-xl p-5 shadow-xs">
          <div className="mb-3">
            <span className="font-medium">{t('admin.feedback_stats')}</span>
          </div>
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : stats.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              {t('admin.no_feedback')}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.model_name')}</TableHead>
                  <TableHead className="text-center">{t('admin.total_feedback')}</TableHead>
                  <TableHead className="text-center">{t('admin.helpful')}</TableHead>
                  <TableHead className="text-center">{t('admin.not_helpful')}</TableHead>
                  <TableHead className="text-center">{t('admin.helpful_rate')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.map((row) => {
                  const rate =
                    row.totalCount > 0 ? Math.round((row.helpfulCount / row.totalCount) * 100) : 0
                  return (
                    <TableRow key={row.modelName}>
                      <TableCell className="font-medium">{row.modelName || '—'}</TableCell>
                      <TableCell className="text-center">{row.totalCount}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="gap-1">
                          <ThumbsUp className="size-3" />
                          {row.helpfulCount}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="gap-1">
                          <ThumbsDown className="size-3" />
                          {row.notHelpfulCount}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            rate >= 70 ? 'default' : rate >= 40 ? 'secondary' : 'destructive'
                          }
                        >
                          {rate}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </>
  )
}

export default SummaryFeedbackAdminPage
