import { Cell, Pie, PieChart } from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { Overview } from '@/types'

interface StatusPieChartProps {
  overview: Overview
}

const chartConfig: ChartConfig = {
  active: {
    label: 'Active',
    color: 'hsl(var(--chart-2))',
  },
  offers: {
    label: 'Offered',
    color: 'hsl(var(--chart-1))',
  },
  rejected: {
    label: 'Rejected',
    color: 'hsl(var(--destructive))',
  },
  ghosted: {
    label: 'Ghosted',
    color: 'hsl(var(--muted-foreground))',
  },
}

export function StatusPieChart({ overview }: StatusPieChartProps) {
  const chartData = [
    { name: 'active', label: 'Active', value: overview.active, fill: 'var(--color-active)' },
    { name: 'offers', label: 'Offered', value: overview.offers, fill: 'var(--color-offers)' },
    {
      name: 'rejected',
      label: 'Rejected',
      value: overview.rejected,
      fill: 'var(--color-rejected)',
    },
    {
      name: 'ghosted',
      label: 'Ghosted',
      value: overview.ghosted,
      fill: 'var(--color-ghosted)',
    },
  ].filter((d) => d.value > 0)

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[260px] w-full">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="label" />} />
        <Pie data={chartData} dataKey="value" nameKey="label" innerRadius={56} strokeWidth={4}>
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Pie>
        <ChartLegend content={<ChartLegendContent nameKey="label" />} />
      </PieChart>
    </ChartContainer>
  )
}
