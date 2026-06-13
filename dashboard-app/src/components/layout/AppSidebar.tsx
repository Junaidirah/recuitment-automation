import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Briefcase,
  ClockAlert,
  LayoutDashboard,
  Sparkles,
  Target,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useCandidate, useFollowups } from '@/hooks/useApi'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/ats', label: 'ATS & Skills', icon: Target },
  { to: '/followups', label: 'Follow-ups', icon: ClockAlert },
]

export function AppSidebar() {
  const { data: candidate } = useCandidate()
  const { data: followups } = useFollowups()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border/60">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">Job Tracker</span>
            <span className="text-xs text-muted-foreground">
              {candidate?.name ?? 'Junaidi Rahmat'}
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild tooltip={item.label}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                          : ''
                      }
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                  {item.to === '/followups' && !!followups?.length && (
                    <SidebarMenuBadge className="bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      {followups.length}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5 group-data-[collapsible=icon]:hidden">
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-muted-foreground">ATS Score</span>
            <span className="font-mono text-lg font-semibold text-primary">
              {candidate?.ats_score ?? '--'}
            </span>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {candidate?.ats_grade ?? 'Excellent'}
          </span>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
