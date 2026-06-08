import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle } from 'lucide-react';
import { UiConceptWithProgress } from '@/lib/types/uiModels';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

interface KeyConceptsSectionProps {
  concepts: UiConceptWithProgress[];
  onConceptClick: (conceptId: string) => void;
  isLoading?: boolean;
  currentConceptTitle?: string | null;
  /** When true, do not render the "Key Concepts:" heading (e.g. when caller renders it elsewhere). */
  hideTitle?: boolean;
  /** When true, use tighter bottom padding (e.g. when followed by revision progress in AIRevisionChat). */
  compactBottom?: boolean;
}

export const KeyConceptsSection = ({
  concepts,
  onConceptClick,
  isLoading = false,
  currentConceptTitle,
  hideTitle = false,
  compactBottom = false,
}: KeyConceptsSectionProps) => {
  console.log('[KeyConceptsSection] Rendering with concepts:', concepts.map(c => ({
    title: c.title,
    isReviewed: c.isReviewed,
    isCurrent: c.title === currentConceptTitle
  })));

  const containerClass = `bg-muted/10 rounded-md p-3 ${compactBottom ? 'pb-1' : ''}`;
  if (isLoading) {
    return (
      <div className={containerClass}>
        {!hideTitle && <h3 className="text-sm font-medium mb-2">Key Concepts:</h3>}
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-6 w-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      {!hideTitle && <h3 className="text-sm font-medium mb-2">Key Concepts:</h3>}
      <ScrollArea className={`whitespace-nowrap ${compactBottom ? 'pb-1' : 'pb-2'}`}>
        <div className="flex gap-2 flex-wrap">
          {concepts.map((concept, index) => {
            const isCurrent = concept.title === currentConceptTitle;
            const isReviewed = concept.isReviewed;

            // Logic: 
            // - If reviewed: Green (completed) - takes priority even if current
            // - Else if current (active) but not reviewed: Blue
            // - Otherwise: Outline/Default

            let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "outline";
            let badgeClass = "cursor-pointer px-2 py-1 mb-2 transition-all duration-300 bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400";

            if (isCurrent) {
              badgeVariant = "default";
              badgeClass = "cursor-pointer px-2 py-1 mb-2 transition-all duration-300 bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-105 shadow-md border-transparent";
            } else if (isReviewed) {
              badgeVariant = "default";
              badgeClass = "cursor-pointer px-2 py-1 mb-2 transition-all duration-300 bg-green-600 text-white hover:bg-green-700 transform hover:scale-105 border-transparent";
            }

            return (
              <motion.div
                key={concept.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
              >
                <Badge
                  variant={badgeVariant}
                  className={badgeClass}
                  onClick={() => onConceptClick(concept.id)}
                >
                  {isReviewed && <CheckCircle className="h-3 w-3 mr-1" />}
                  {concept.title}
                </Badge>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
