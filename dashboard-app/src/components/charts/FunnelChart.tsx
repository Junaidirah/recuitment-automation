import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { FunnelStage } from '@/types'

interface FunnelChartProps {
  data: FunnelStage[]
}

const chartConfig: ChartConfig = {
  count: {
    label: 'Candidates',
    color: 'hsl(var(--chart-1))',
  },
}

export function FunnelChart({ data }: FunnelChartProps) {
  const total = data[0]?.count || 1
  const chartData = data.map((d) => ({
    ...d,
    pct: Math.round((d.count / total) * 100),
  }))

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-[320px] w-full">
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ left: 12, right: 32, top: 4, bottom: 4 }}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="stage"
          width={120}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              formatter={(value, _name, item) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-muted-foreground">{item.payload.stage}</span>
                  <span className="font-mono font-medium tabular-nums text-foreground">
                    {value} ({item.payload.pct}%)
                  </span>
                </div>
              )}
            />
          }
        />
        <Bar dataKey="count" fill="var(--color-count)" radius={[0, 6, 6, 0]} barSize={24}>
          <LabelList
            dataKey="pct"
            position="right"
            formatter={(value: number) => `${value}%`}
            className="fill-foreground font-mono text-xs"
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
