import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { STATUS_VARIANT, type ApplicationStatus } from '@/types'

interface StatusBadgeProps {
  status: ApplicationStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { variant, className: statusClassName } = STATUS_VARIANT[status]

  return (
    <Badge variant={variant} className={cn('font-medium', statusClassName, className)}>
      {status}
    </Badge>
  )
}
