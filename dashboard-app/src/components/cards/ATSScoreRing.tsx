import { RadialBar, RadialBarChart, PolarAngleAxis } from 'recharts'

import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { cn } from '@/lib/utils'

interface ATSScoreRingProps {
  score: number
  grade?: string
  size?: number
}

const chartConfig: ChartConfig = {
  score: {
    label: 'ATS Score',
    color: 'hsl(var(--primary))',
  },
}

export function ATSScoreRing({ score, grade, size = 180 }: ATSScoreRingProps) {
  const data = [{ name: 'score', value: score, fill: 'hsl(var(--primary))' }]

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ChartContainer config={chartConfig} className="aspect-square h-full w-full">
        <RadialBarChart
          data={data}
          startAngle={90}
          endAngle={-270}
          innerRadius="75%"
          outerRadius="100%"
          barSize={12}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'hsl(var(--muted))' }} />
        </RadialBarChart>
      </ChartContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-4xl font-bold tracking-tight text-foreground">
          {score}
        </span>
        {grade && (
          <span
            className={cn(
              'mt-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
              score >= 90 && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
              score >= 80 && score < 90 && 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
              score >= 70 && score < 80 && 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
              score < 70 && 'bg-muted text-muted-foreground'
            )}
          >
            {grade}
          </span>
        )}
      </div>
    </div>
  )
}
