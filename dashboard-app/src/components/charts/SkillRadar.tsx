import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  PolarRadiusAxis,
} from 'recharts'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { SkillGapRow } from '@/types'

interface SkillRadarProps {
  data: SkillGapRow[]
}

const chartConfig: ChartConfig = {
  have: {
    label: 'You',
    color: 'hsl(var(--primary))',
  },
  market: {
    label: 'Market Demand',
    color: 'hsl(var(--chart-4))',
  },
}

export function SkillRadar({ data }: SkillRadarProps) {
  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[340px] w-full">
      <RadarChart data={data}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <PolarGrid />
        <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="You"
          dataKey="have"
          stroke="var(--color-have)"
          fill="var(--color-have)"
          fillOpacity={0.25}
        />
        <Radar
          name="Market Demand"
          dataKey="market"
          stroke="var(--color-market)"
          fill="var(--color-market)"
          fillOpacity={0.1}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </RadarChart>
    </ChartContainer>
  )
}
