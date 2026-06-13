import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { TitleRow } from '@/types'

interface TitlesChartProps {
  data: TitleRow[]
}

const chartConfig: ChartConfig = {
  success_rate_pct: {
    label: 'Success Rate',
    color: 'hsl(var(--chart-2))',
  },
}

export function TitlesChart({ data }: TitlesChartProps) {
  const chartData = [...data]
    .sort((a, b) => b.success_rate_pct - a.success_rate_pct)
    .slice(0, 8)

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-[320px] w-full">
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ left: 12, right: 32, top: 4, bottom: 4 }}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <XAxis type="number" hide domain={[0, 100]} />
        <YAxis
          type="category"
          dataKey="title"
          width={140}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fontSize: 11 }}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              formatter={(value, _name, item) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-muted-foreground">{item.payload.title}</span>
                  <span className="font-mono font-medium tabular-nums text-foreground">
                    {value}% ({item.payload.applications} apps)
                  </span>
                </div>
              )}
            />
          }
        />
        <Bar
          dataKey="success_rate_pct"
          fill="var(--color-success_rate_pct)"
          radius={[0, 6, 6, 0]}
          barSize={20}
        >
          <LabelList
            dataKey="success_rate_pct"
            position="right"
            formatter={(value: number) => `${value}%`}
            className="fill-foreground font-mono text-xs"
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
