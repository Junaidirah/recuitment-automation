import { Award, Ghost, TrendingUp } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricCard } from '@/components/cards/MetricCard'
import { FunnelChart } from '@/components/charts/FunnelChart'
import { SourceChart } from '@/components/charts/SourceChart'
import { TitlesChart } from '@/components/charts/TitlesChart'
import { useFunnel, useOverview, useSources, useTitles } from '@/hooks/useApi'

export default function Analytics() {
  const { data: overview, isLoading: overviewLoading } = useOverview()
  const { data: funnel, isLoading: funnelLoading } = useFunnel()
  const { data: sources, isLoading: sourcesLoading } = useSources()
  const { data: titles, isLoading: titlesLoading } = useTitles()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Konversi funnel, efektivitas sumber lamaran, dan performa per posisi.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Response Rate"
          value={overview ? `${overview.response_rate_pct}%` : 0}
          icon={TrendingUp}
          sublabel="Lamaran yang mendapat respons"
          iconClassName="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          isLoading={overviewLoading}
        />
        <MetricCard
          label="Ghost Rate"
          value={overview ? `${overview.ghost_rate_pct}%` : 0}
          icon={Ghost}
          sublabel="Lamaran tanpa kabar"
          trend={overview && overview.ghost_rate_pct > 30 ? 'down' : 'neutral'}
          iconClassName="bg-muted text-muted-foreground"
          isLoading={overviewLoading}
        />
        <MetricCard
          label="Offer Rate"
          value={overview ? `${overview.offer_rate_pct}%` : 0}
          icon={Award}
          sublabel="Lamaran yang berujung offer"
          trend="up"
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          isLoading={overviewLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Interview Funnel</CardTitle>
            <CardDescription>Konversi kandidat dari setiap tahap seleksi</CardDescription>
          </CardHeader>
          <CardContent>
            {funnelLoading ? (
              <Skeleton className="h-[320px] w-full" />
            ) : (
              <FunnelChart data={funnel ?? []} />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Best Performing Titles</CardTitle>
            <CardDescription>Tingkat keberhasilan per posisi</CardDescription>
          </CardHeader>
          <CardContent>
            {titlesLoading ? (
              <Skeleton className="h-[320px] w-full" />
            ) : (
              <TitlesChart data={titles ?? []} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Source Effectiveness</CardTitle>
          <CardDescription>
            Perbandingan jumlah lamaran, respons, interview, dan offer per platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sourcesLoading ? (
            <Skeleton className="h-[320px] w-full" />
          ) : (
            <SourceChart data={sources ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
