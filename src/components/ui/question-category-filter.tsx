import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QuestionCategoryBadge } from './question-category-badge';
import { useQuestionCategories } from '@/hooks/useQuestionCategories';
import { cn } from '@/lib/utils';

interface QuestionCategoryFilterProps {
  selectedCategories: string[];
  onCategoryChange: (categories: string[]) => void;
  showAllOption?: boolean;
  className?: string;
}

export function QuestionCategoryFilter({
  selectedCategories,
  onCategoryChange,
  showAllOption = true,
  className
}: QuestionCategoryFilterProps) {
  const { categories, isLoading } = useQuestionCategories();
  const [showAll, setShowAll] = useState(selectedCategories.length === 0);

  const handleCategoryToggle = (categoryValue: string) => {
    if (showAll) {
      // If "All" is selected, switch to specific category
      setShowAll(false);
      onCategoryChange([categoryValue]);
    } else if (selectedCategories.includes(categoryValue)) {
      // Remove category
      const newCategories = selectedCategories.filter(cat => cat !== categoryValue);
      if (newCategories.length === 0) {
        setShowAll(true);
        onCategoryChange([]);
      } else {
        onCategoryChange(newCategories);
      }
    } else {
      // Add category
      onCategoryChange([...selectedCategories, categoryValue]);
    }
  };

  const handleShowAll = () => {
    setShowAll(true);
    onCategoryChange([]);
  };

  if (isLoading) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle className="text-lg">Question Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="text-lg">Question Categories</CardTitle>
        <p className="text-sm text-muted-foreground">
          Filter questions by type to focus your practice
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {showAllOption && (
            <Button
              variant={showAll ? "default" : "outline"}
              size="sm"
              onClick={handleShowAll}
              className="w-full justify-start"
            >
              <Badge variant="secondary" className="mr-2">
                All
              </Badge>
              All Categories ({categories.length})
            </Button>
          )}
          
          <div className="grid grid-cols-1 gap-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={
                  showAll || selectedCategories.includes(category.value) 
                    ? "default" 
                    : "outline"
                }
                size="sm"
                onClick={() => handleCategoryToggle(category.value)}
                className="w-full justify-start"
                style={{
                  backgroundColor: showAll || selectedCategories.includes(category.value) 
                    ? category.color 
                    : undefined,
                  borderColor: !showAll && !selectedCategories.includes(category.value) 
                    ? category.color 
                    : undefined,
                  color: !showAll && !selectedCategories.includes(category.value) 
                    ? category.color 
                    : 'white'
                }}
              >
                <QuestionCategoryBadge
                  category={category}
                  size="sm"
                  variant="outline"
                  className="mr-2"
                />
                <span className="capitalize">{category.value}</span>
                <span className="ml-auto text-xs opacity-75">
                  {/* This would show question count in a real implementation */}
                </span>
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Simplified inline filter for smaller spaces
interface InlineCategoryFilterProps {
  selectedCategories: string[];
  onCategoryChange: (categories: string[]) => void;
  className?: string;
  allowedCategories?: string[];
}

export function InlineCategoryFilter({
  selectedCategories,
  onCategoryChange,
  className,
  allowedCategories
}: InlineCategoryFilterProps) {
  const { categories, isLoading } = useQuestionCategories();

  const filteredCategories = allowedCategories
    ? categories.filter(cat => allowedCategories.includes(cat.value))
    : categories;

  if (isLoading) {
    return (
      <div className={cn("flex flex-wrap gap-2", className)}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {filteredCategories.map((category) => {
        const isSelected = selectedCategories.includes(category.value);
        return (
          <Button
            key={category.value}
            variant={isSelected ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (isSelected) {
                onCategoryChange(selectedCategories.filter(cat => cat !== category.value));
              } else {
                onCategoryChange([...selectedCategories, category.value]);
              }
            }}
            className={isSelected ? "text-primary-foreground" : ""}
            style={{
              backgroundColor: isSelected ? category.color : undefined,
              borderColor: !isSelected ? category.color : undefined,
              color: isSelected ? undefined : category.color,
            }}
          >
            <QuestionCategoryBadge
              category={category}
              size="sm"
              variant={isSelected ? "default" : "outline"}
              className={isSelected ? 'text-white' : ''}
            />
          </Button>
        );
      })}
    </div>
  );
} 