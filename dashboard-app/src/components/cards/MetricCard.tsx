import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  sublabel?: string
  trend?: 'up' | 'down' | 'neutral'
  iconClassName?: string
  isLoading?: boolean
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  sublabel,
  trend = 'neutral',
  iconClassName,
  isLoading,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border-border/60 shadow-sm">
        <CardContent className="flex items-start justify-between gap-4 p-5">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-10 w-10 rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl border-border/60 shadow-sm">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-mono text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {sublabel && (
            <p
              className={cn(
                'text-xs',
                trend === 'up' && 'text-emerald-600 dark:text-emerald-400',
                trend === 'down' && 'text-red-600 dark:text-red-400',
                trend === 'neutral' && 'text-muted-foreground'
              )}
            >
              {sublabel}
            </p>
          )}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary',
            iconClassName
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  )
}
