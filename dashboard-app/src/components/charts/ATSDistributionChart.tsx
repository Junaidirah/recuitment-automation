import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { ATSDistributionRow } from '@/types'

interface ATSDistributionChartProps {
  data: ATSDistributionRow[]
}

const chartConfig: ChartConfig = {
  count: {
    label: 'Job Matches',
    color: 'hsl(var(--primary))',
  },
}

const ORDER: ATSDistributionRow['range'][] = ['90-100', '80-89', '70-79', '<70']

export function ATSDistributionChart({ data }: ATSDistributionChartProps) {
  const chartData = ORDER.map(
    (range) => data.find((d) => d.range === range) ?? { range, count: 0 }
  )

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
      <BarChart data={chartData} margin={{ left: 0, right: 12, top: 4, bottom: 4 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="range" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={28} allowDecimals={false} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Bar dataKey="count" fill="var(--color-count)" radius={4} barSize={48} />
      </BarChart>
    </ChartContainer>
  )
}
