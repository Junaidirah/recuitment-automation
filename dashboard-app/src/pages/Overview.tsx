import { useState } from 'react'
import { Award, Briefcase, ChevronLeft, ChevronRight, TrendingUp, Zap } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricCard } from '@/components/cards/MetricCard'
import { WeeklyChart } from '@/components/charts/WeeklyChart'
import { StatusPieChart } from '@/components/charts/StatusPieChart'
import { useApplications, useOverview, useWeekly } from '@/hooks/useApi'
import type { ApplicationRow, ApplicationStatus } from '@/types'

const KANBAN_STAGES: ApplicationStatus[] = [
  'Applied',
  'HR Screening',
  'Technical Test',
  'Interview',
  'Final Interview',
  'Offer',
  'Accepted',
]

const PAGE_SIZE = 10

export default function Overview() {
  const { data: overview, isLoading: overviewLoading } = useOverview()
  const { data: weekly, isLoading: weeklyLoading } = useWeekly()
  const { data: applications, isLoading: applicationsLoading } = useApplications()
  const [pageByStage, setPageByStage] = useState<Record<string, number>>({})

  const byStage: Record<string, ApplicationRow[]> = {}
  for (const stage of KANBAN_STAGES) byStage[stage] = []
  for (const app of applications ?? []) {
    if (byStage[app.status]) byStage[app.status].push(app)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Snapshot lamaran kerja kamu minggu ini.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Applied"
          value={overview?.total_applications ?? 0}
          icon={Briefcase}
          sublabel={overview ? `+${overview.this_week} minggu ini` : undefined}
          trend="up"
          isLoading={overviewLoading}
        />
        <MetricCard
          label="Active"
          value={overview?.active ?? 0}
          icon={Zap}
          sublabel={overview ? `${overview.interviews} dalam interview` : undefined}
          iconClassName="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          isLoading={overviewLoading}
        />
        <MetricCard
          label="Response Rate"
          value={overview ? `${overview.response_rate_pct}%` : 0}
          icon={TrendingUp}
          sublabel={overview ? `Ghost rate ${overview.ghost_rate_pct}%` : undefined}
          trend={overview && overview.ghost_rate_pct > 30 ? 'down' : 'up'}
          iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
          isLoading={overviewLoading}
        />
        <MetricCard
          label="Offers"
          value={overview?.offers ?? 0}
          icon={Award}
          sublabel={overview ? `${overview.offer_rate_pct}% offer rate` : undefined}
          trend="up"
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          isLoading={overviewLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Weekly Activity</CardTitle>
            <CardDescription>Lamaran dikirim vs respons diterima (6 minggu terakhir)</CardDescription>
          </CardHeader>
          <CardContent>
            {weeklyLoading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <WeeklyChart data={weekly ?? []} />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Status Breakdown</CardTitle>
            <CardDescription>Distribusi status seluruh lamaran</CardDescription>
          </CardHeader>
          <CardContent>
            {overviewLoading || !overview ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <StatusPieChart overview={overview} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Pipeline</CardTitle>
          <CardDescription>Lamaran aktif per tahap, dari Applied sampai Accepted</CardDescription>
        </CardHeader>
        <CardContent>
          {applicationsLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {KANBAN_STAGES.map((stage) => (
                <Skeleton key={stage} className="h-40 w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {KANBAN_STAGES.map((stage) => {
                const items = byStage[stage] ?? []
                const page = pageByStage[stage] ?? 0
                const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
                const pageItems = items.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)

                return (
                  <div key={stage} className="min-w-0">
                    <div className="mb-2 flex items-center justify-between px-1">
                      <span className="text-sm font-medium">{stage}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground">
                        {items.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {pageItems.length ? (
                        pageItems.map((app) => (
                          <div
                            key={app.id}
                            className="rounded-xl border border-border/60 bg-card p-3 shadow-sm"
                          >
                            <p className="truncate text-sm font-semibold">{app.company}</p>
                            <p className="truncate text-xs text-muted-foreground">{app.title}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
                                {app.ats_score}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {app.days_since_update}d waiting
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-xl border border-dashed border-border/60 p-3 text-center text-xs text-muted-foreground">
                          Kosong
                        </div>
                      )}
                    </div>
                    {pageCount > 1 && (
                      <div className="mt-2 flex items-center justify-between px-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          disabled={page === 0}
                          onClick={() =>
                            setPageByStage((prev) => ({ ...prev, [stage]: page - 1 }))
                          }
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <span className="font-mono text-xs text-muted-foreground">
                          {page + 1}/{pageCount}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          disabled={page >= pageCount - 1}
                          onClick={() =>
                            setPageByStage((prev) => ({ ...prev, [stage]: page + 1 }))
                          }
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
