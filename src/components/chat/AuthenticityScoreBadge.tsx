import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface AuthenticityScoreBadgeProps {
  score: number | null | undefined;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

/**
 * Component to display authenticity score as a colored badge
 * Score ranges:
 * - 80-100: Green (Excellent)
 * - 50-79: Yellow (Good)
 * - 0-49: Red (Needs Improvement)
 */
export const AuthenticityScoreBadge = ({
  score,
  size = 'sm',
  showLabel = false,
  className,
}: AuthenticityScoreBadgeProps) => {
  if (score === null || score === undefined) {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 50) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 50) return 'Good';
    return 'Needs Improvement';
  };

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        'font-semibold border',
        getScoreColor(score),
        sizeClasses[size],
        className
      )}
    >
      {score}
      {showLabel && (
        <span className="ml-1 font-normal opacity-75">
          - {getScoreLabel(score)}
        </span>
      )}
    </Badge>
  );
};


