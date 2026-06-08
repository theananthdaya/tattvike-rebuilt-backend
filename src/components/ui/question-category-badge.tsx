import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Book, Lightbulb, TestTube, BarChart3, Globe, Star, HelpCircle } from 'lucide-react';

interface QuestionCategoryBadgeProps {
  category: {
    value: string;
    description: string;
    color: string;
    icon: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'secondary';
  className?: string;
}

const iconMap = {
  book: Book,
  lightbulb: Lightbulb,
  flask: TestTube,
  chart: BarChart3,
  globe: Globe,
  star: Star,
  'help-circle': HelpCircle,
};

export function QuestionCategoryBadge({ 
  category, 
  size = 'md', 
  variant = 'default',
  className 
}: QuestionCategoryBadgeProps) {
  const IconComponent = iconMap[category.icon as keyof typeof iconMap] || HelpCircle;
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <Badge
      variant={variant}
      className={cn(
        sizeClasses[size],
        'flex items-center gap-1.5 font-medium',
        variant === 'default' && 'text-white',
        className
      )}
      style={{
        backgroundColor: variant === 'default' ? category.color : undefined,
        borderColor: variant === 'outline' ? category.color : undefined,
        color: variant === 'outline' ? category.color : undefined,
      }}
    >
      <IconComponent className={iconSizes[size]} />
      <span className="capitalize">{category.value}</span>
    </Badge>
  );
}

// Simplified version for just the category value
interface SimpleCategoryBadgeProps {
  categoryValue: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'secondary';
  className?: string;
}

export function SimpleCategoryBadge({ 
  categoryValue, 
  size = 'md', 
  variant = 'default',
  className 
}: SimpleCategoryBadgeProps) {
  // This would need the useQuestionCategories hook in a real implementation
  // For now, we'll use a fallback
  const fallbackCategory = {
    value: categoryValue,
    description: 'Question category',
    color: 'hsl(var(--muted-foreground))',
    icon: 'help-circle'
  };

  return (
    <QuestionCategoryBadge
      category={fallbackCategory}
      size={size}
      variant={variant}
      className={className}
    />
  );
} 