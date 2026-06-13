import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { SourceRow } from '@/types'

interface SourceChartProps {
  data: SourceRow[]
}

const chartConfig: ChartConfig = {
  applications: {
    label: 'Applications',
    color: 'hsl(var(--chart-1))',
  },
  responses: {
    label: 'Responses',
    color: 'hsl(var(--chart-2))',
  },
  interviews: {
    label: 'Interviews',
    color: 'hsl(var(--chart-3))',
  },
  offers: {
    label: 'Offers',
    color: 'hsl(var(--chart-4))',
  },
}

export function SourceChart({ data }: SourceChartProps) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-[320px] w-full">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 4, bottom: 4 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="platform"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval={0}
          tick={{ fontSize: 11 }}
        />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="applications" fill="var(--color-applications)" radius={4} />
        <Bar dataKey="responses" fill="var(--color-responses)" radius={4} />
        <Bar dataKey="interviews" fill="var(--color-interviews)" radius={4} />
        <Bar dataKey="offers" fill="var(--color-offers)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
