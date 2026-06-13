import { useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { format } from 'date-fns'
import { ArrowUpDown, ExternalLink, Search } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AddApplicationDialog } from '@/components/AddApplicationDialog'
import { StatusBadge } from '@/components/StatusBadge'
import { useApplication, useApplications, useUpdateApplicationStatus } from '@/hooks/useApi'
import { ALL_STATUSES, type ApplicationRow, type ApplicationStatus } from '@/types'

type SortKey = 'date' | 'ats' | 'days'

export default function Applications() {
  const { data: applications, isLoading } = useApplications()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [platformFilter, setPlatformFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const platforms = useMemo(() => {
    const set = new Set((applications ?? []).map((a) => a.platform))
    return Array.from(set).sort()
  }, [applications])

  const rows = useMemo(() => {
    let result = applications ?? []

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        (a) => a.company.toLowerCase().includes(q) || a.title.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== 'all') {
      result = result.filter((a) => a.status === statusFilter)
    }
    if (platformFilter !== 'all') {
      result = result.filter((a) => a.platform === platformFilter)
    }

    const sorted = [...result].sort((a, b) => {
      let cmp: number
      if (sortKey === 'date') {
        cmp = new Date(a.application_date).getTime() - new Date(b.application_date).getTime()
      } else if (sortKey === 'ats') {
        cmp = a.ats_score - b.ats_score
      } else {
        cmp = a.days_since_update - b.days_since_update
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return sorted
  }, [applications, search, statusFilter, platformFilter, sortKey, sortDir])

  const columns = useMemo<ColumnDef<ApplicationRow>[]>(
    () => [
      {
        accessorKey: 'company',
        header: 'Company',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.original.company}</p>
            <p className="truncate text-xs text-muted-foreground">{row.original.title}</p>
          </div>
        ),
      },
      {
        accessorKey: 'platform',
        header: 'Platform',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{row.original.platform}</span>
        ),
      },
      {
        accessorKey: 'application_date',
        header: 'Date',
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
            {format(new Date(row.original.application_date), 'dd MMM yyyy')}
          </span>
        ),
      },
      {
        accessorKey: 'days_since_update',
        header: 'Days',
        cell: ({ row }) => (
          <span className="font-mono text-sm tabular-nums">{row.original.days_since_update}d</span>
        ),
      },
      {
        accessorKey: 'ats_score',
        header: 'ATS Score',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-medium tabular-nums">
            {row.original.ats_score}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
    ],
    []
  )

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Applications</h1>
          <p className="text-sm text-muted-foreground">
            {applications?.length ?? 0} lamaran tercatat &mdash; klik baris untuk detail.
          </p>
        </div>
        <AddApplicationDialog />
      </div>

      <Card className="rounded-2xl border-border/60 shadow-sm">
        <CardContent className="space-y-4 p-4 md:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari company atau role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-44">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {ALL_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-full md:w-44">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                {platforms.map((platform) => (
                  <SelectItem key={platform} value={platform}>
                    {platform}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort by</span>
            {(
              [
                { key: 'date', label: 'Date' },
                { key: 'ats', label: 'ATS Score' },
                { key: 'days', label: 'Days' },
              ] as { key: SortKey; label: string }[]
            ).map((opt) => (
              <Button
                key={opt.key}
                variant={sortKey === opt.key ? 'secondary' : 'outline'}
                size="sm"
                className="h-7 gap-1.5 text-xs"
                onClick={() => toggleSort(opt.key)}
              >
                {opt.label}
                <ArrowUpDown className="h-3 w-3" />
                {sortKey === opt.key && (sortDir === 'asc' ? '↑' : '↓')}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedId(row.original.id)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                      Tidak ada lamaran yang cocok.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ApplicationDetailSheet id={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  )
}

function ApplicationDetailSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data: detail, isLoading } = useApplication(id ?? undefined)
  const updateStatus = useUpdateApplicationStatus()

  return (
    <Sheet open={!!id} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {isLoading || !detail ? (
          <div className="space-y-4 pt-6">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            <SheetHeader>
              <SheetTitle>{detail.company}</SheetTitle>
              <SheetDescription>{detail.title}</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Status</span>
                <Select
                  value={detail.status}
                  onValueChange={(value) => {
                    updateStatus.mutate(
                      { id: detail.id, status: value as ApplicationStatus },
                      {
                        onSuccess: () =>
                          toast.success(`Status diubah ke "${value}"`),
                        onError: () => toast.error('Gagal memperbarui status'),
                      }
                    )
                  }}
                >
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl border border-border/60 p-3">
                <div>
                  <p className="text-xs text-muted-foreground">Platform</p>
                  <p className="text-sm font-medium">{detail.platform}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">ATS Score</p>
                  <p className="font-mono text-sm font-medium">{detail.ats_score}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Applied On</p>
                  <p className="text-sm font-medium">
                    {format(new Date(detail.application_date), 'dd MMM yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Days Since Update</p>
                  <p className="font-mono text-sm font-medium">{detail.days_since_update}d</p>
                </div>
              </div>

              {detail.job_url && (
                <a
                  href={detail.job_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  Lihat lowongan
                </a>
              )}

              <div>
                <p className="mb-1.5 text-sm font-medium text-muted-foreground">Notes</p>
                <p className="rounded-xl border border-border/60 bg-muted/30 p-3 text-sm">
                  {detail.notes || 'Belum ada catatan.'}
                </p>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-muted-foreground">Status History</p>
                <div className="space-y-3">
                  {detail.status_history.length ? (
                    detail.status_history.map((entry, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="mt-1 flex flex-col items-center">
                          <div className="h-2 w-2 rounded-full bg-primary" />
                          {idx < detail.status_history.length - 1 && (
                            <div className="mt-1 w-px flex-1 bg-border" />
                          )}
                        </div>
                        <div className="flex-1 pb-3">
                          <div className="flex items-center gap-2">
                            {entry.from_status && (
                              <>
                                <Badge variant="outline" className="text-xs">
                                  {entry.from_status}
                                </Badge>
                                <span className="text-xs text-muted-foreground">&rarr;</span>
                              </>
                            )}
                            <StatusBadge status={entry.to_status} className="text-xs" />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {format(new Date(entry.changed_at), 'dd MMM yyyy, HH:mm')}
                          </p>
                          {entry.note && <p className="mt-1 text-sm">{entry.note}</p>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Belum ada riwayat status.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
