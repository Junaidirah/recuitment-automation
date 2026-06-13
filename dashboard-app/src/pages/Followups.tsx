import { format } from 'date-fns'
import { AlertTriangle, Copy } from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCandidate, useFollowups } from '@/hooks/useApi'
import type { FollowupRow } from '@/types'

function buildFollowupEmail(row: FollowupRow, candidateName: string) {
  return `Subject: Following up on ${row.title} application at ${row.company}

Hi Hiring Team,

I hope you're doing well. I'm writing to follow up on my application for the ${row.title} position at ${row.company}, submitted on ${format(
    new Date(row.application_date),
    'dd MMM yyyy'
  )} via ${row.platform}. I remain very interested in this opportunity and would love to hear about the status of my application whenever convenient.

Thank you for your time and consideration.

Best regards,
${candidateName}`
}

export default function Followups() {
  const { data: followups, isLoading } = useFollowups()
  const { data: candidate } = useCandidate()

  const handleCopy = async (row: FollowupRow) => {
    const text = buildFollowupEmail(row, candidate?.name ?? 'Junaidi Rahmat')
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Template follow-up email disalin ke clipboard')
    } catch {
      toast.error('Gagal menyalin ke clipboard')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Follow-ups</h1>
        <p className="text-sm text-muted-foreground">
          Lamaran yang sudah lebih dari 7 hari tanpa respons.
        </p>
      </div>

      {!isLoading && followups && followups.length > 0 && (
        <Alert className="rounded-2xl border-amber-500/50 bg-amber-500/10 text-amber-700 [&>svg]:text-amber-600 dark:text-amber-400 dark:[&>svg]:text-amber-400">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>
            {followups.length} lamaran butuh follow-up
          </AlertTitle>
          <AlertDescription className="text-amber-700/90 dark:text-amber-400/90">
            Lamaran berikut belum mendapat respons lebih dari 7 hari. Pertimbangkan untuk
            mengirim email follow-up ke recruiter.
          </AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : followups && followups.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Days Waiting</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followups.map((row, idx) => (
                  <TableRow key={`${row.company}-${idx}`}>
                    <TableCell className="font-medium">{row.company}</TableCell>
                    <TableCell className="text-muted-foreground">{row.title}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                      {format(new Date(row.application_date), 'dd MMM yyyy')}
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-amber-600 dark:text-amber-400">
                        {row.days_waiting}d
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{row.platform}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5"
                        onClick={() => handleCopy(row)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy Email
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
              <p className="text-sm font-medium">Tidak ada follow-up yang dibutuhkan</p>
              <p className="text-sm text-muted-foreground">
                Semua lamaran masih dalam rentang waktu wajar atau sudah ada update terbaru.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
