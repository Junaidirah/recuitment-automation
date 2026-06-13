import { useMemo, useState } from 'react'
import { MapPin, Sparkles, TrendingDown, TrendingUp } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ATSScoreRing } from '@/components/cards/ATSScoreRing'
import { ATSDistributionChart } from '@/components/charts/ATSDistributionChart'
import { SkillRadar } from '@/components/charts/SkillRadar'
import {
  useATSDistribution,
  useATSTop,
  useCandidate,
  useSkillGap,
} from '@/hooks/useApi'
import { cn } from '@/lib/utils'

const ACTION_STYLES: Record<string, string> = {
  'APPLY NOW': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  REVIEW: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  SKIP: 'bg-muted text-muted-foreground',
}

export default function ATSSkills() {
  const { data: candidate, isLoading: candidateLoading } = useCandidate()
  const { data: distribution, isLoading: distributionLoading } = useATSDistribution()
  const { data: skillGap, isLoading: skillGapLoading } = useSkillGap()
  const { data: topMatches, isLoading: topMatchesLoading } = useATSTop()
  const [sortDesc, setSortDesc] = useState(true)

  const sortedMatches = useMemo(() => {
    const list = [...(topMatches ?? [])]
    list.sort((a, b) => (sortDesc ? b.match_score - a.match_score : a.match_score - b.match_score))
    return list
  }, [topMatches, sortDesc])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">ATS & Skills</h1>
        <p className="text-sm text-muted-foreground">
          Profil ATS, kesenjangan skill terhadap market, dan top job matches.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-sm lg:col-span-2">
          <CardContent className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center">
            {candidateLoading || !candidate ? (
              <Skeleton className="h-44 w-44 shrink-0 rounded-full" />
            ) : (
              <ATSScoreRing score={candidate.ats_score} grade={candidate.ats_grade} size={176} />
            )}

            <div className="min-w-0 flex-1 space-y-3">
              {candidateLoading || !candidate ? (
                <>
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-16 w-full" />
                </>
              ) : (
                <>
                  <div>
                    <h2 className="text-lg font-semibold">{candidate.name}</h2>
                    <p className="text-sm text-muted-foreground">{candidate.current_role}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {candidate.location} &middot; {candidate.years_exp} tahun pengalaman
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((skill) => (
                      <Badge key={skill} variant="outline" className="rounded-md">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {candidate.strengths?.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <TrendingUp className="h-3.5 w-3.5" />
                          Strengths
                        </p>
                        <ul className="space-y-1 text-xs text-muted-foreground">
                          {candidate.strengths.slice(0, 3).map((s) => (
                            <li key={s} className="leading-relaxed">
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {candidate.improvements?.length > 0 && (
                      <div>
                        <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                          <TrendingDown className="h-3.5 w-3.5" />
                          Areas to Improve
                        </p>
                        <ul className="space-y-1 text-xs text-muted-foreground">
                          {candidate.improvements.slice(0, 3).map((s) => (
                            <li key={s} className="leading-relaxed">
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Score Distribution</CardTitle>
            <CardDescription>Distribusi skor ATS dari seluruh job matches</CardDescription>
          </CardHeader>
          <CardContent>
            {distributionLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <ATSDistributionChart data={distribution ?? []} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Skill Gap Radar</CardTitle>
          <CardDescription>Kekuatan skill kamu dibandingkan permintaan market</CardDescription>
        </CardHeader>
        <CardContent>
          {skillGapLoading ? (
            <Skeleton className="h-[340px] w-full" />
          ) : (
            <SkillRadar data={skillGap ?? []} />
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Top ATS Matches</CardTitle>
          <CardDescription>
            10 lowongan dengan kecocokan tertinggi berdasarkan profil kamu
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {topMatchesLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={() => setSortDesc((d) => !d)}
                  >
                    Score {sortDesc ? '↓' : '↑'}
                  </TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Skills</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedMatches.map((match, idx) => (
                  <TableRow key={`${match.company}-${idx}`}>
                    <TableCell className="font-medium">{match.company}</TableCell>
                    <TableCell className="text-muted-foreground">{match.job_title}</TableCell>
                    <TableCell className="font-mono font-medium tabular-nums">
                      {match.match_score}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn('rounded-md', ACTION_STYLES[match.action])}
                      >
                        {match.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <HoverCard>
                        <HoverCardTrigger asChild>
                          <Badge variant="outline" className="cursor-default rounded-md">
                            <Sparkles className="mr-1 h-3 w-3" />
                            {match.matched_skills.length} matched
                          </Badge>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-72">
                          <div className="space-y-2">
                            <div>
                              <p className="mb-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                Matched Skills
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {match.matched_skills.map((s) => (
                                  <Badge key={s} variant="outline" className="rounded-md text-xs">
                                    {s}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {match.missing_skills.length > 0 && (
                              <div>
                                <p className="mb-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                                  Missing Skills
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {match.missing_skills.map((s) => (
                                    <Badge
                                      key={s}
                                      variant="outline"
                                      className="rounded-md text-xs text-muted-foreground"
                                    >
                                      {s}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
