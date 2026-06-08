import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UiConceptWithProgress } from '@/lib/types/uiModels';
import { CheckCircle2, Circle, BookOpen } from 'lucide-react';

interface ConceptSelectionModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    concepts: UiConceptWithProgress[];
    onSelectConcept: (concept: UiConceptWithProgress) => void;
    currentConceptTitle?: string | null;
}

export function ConceptSelectionModal({
    isOpen,
    onOpenChange,
    concepts,
    onSelectConcept,
    currentConceptTitle
}: ConceptSelectionModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Select a Concept to Revise</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <p className="text-sm text-muted-foreground mb-4">
                        Select a specific concept to start your AI revision session.
                    </p>
                    <ScrollArea className="h-[300px] w-full rounded-md border p-4">
                        <div className="space-y-2">
                            {concepts.map((concept) => {
                                const isCurrent = concept.title === currentConceptTitle;
                                // If current, use blue styling. matches KeyConceptsSection logic
                                // If reviewed AND NOT current, use green/default styling

                                let containerClass = "w-full justify-start text-left h-auto py-3 px-4 hover:bg-muted border transition-all duration-200";
                                let iconColorClass = "text-muted-foreground";

                                if (isCurrent) {
                                    // Active/Current Blue Style (Solid)
                                    containerClass = "w-full justify-start text-left h-auto py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 shadow-md transform scale-[1.02]";
                                    iconColorClass = "text-white";
                                } else if (concept.isReviewed) {
                                    // Reviewed (but not current) style (Solid Green)
                                    containerClass = "w-full justify-start text-left h-auto py-3 px-4 bg-green-600 hover:bg-green-700 text-white transition-all duration-200 shadow-sm";
                                    iconColorClass = "text-white";
                                } else {
                                    // Default style
                                    containerClass = "w-full justify-start text-left h-auto py-3 px-4 hover:bg-muted border border-transparent";
                                    iconColorClass = "text-muted-foreground";
                                }

                                return (
                                    <Button
                                        key={concept.id}
                                        variant="ghost"
                                        className={containerClass}
                                        onClick={() => onSelectConcept(concept)}
                                    >
                                        <div className="flex items-center gap-3 w-full">
                                            {concept.isReviewed ? (
                                                <CheckCircle2 className={`h-5 w-5 shrink-0 ${iconColorClass}`} />
                                            ) : (
                                                <Circle className={`h-5 w-5 shrink-0 ${iconColorClass}`} />
                                            )}
                                            <div className="flex-1">
                                                <div className={`font-medium text-sm ${isCurrent || (concept.isReviewed && !isCurrent) ? 'text-white' : ''}`}>{concept.title}</div>
                                                <div className={`text-xs ${isCurrent ? 'text-blue-100' : (concept.isReviewed ? 'text-green-100' : 'text-muted-foreground')}`}>
                                                    {concept.isReviewed ? 'Reviewed' : 'Not reviewed'}
                                                </div>
                                            </div>
                                            {isCurrent && (
                                                <div className="text-xs font-medium text-blue-600 bg-white px-2 py-0.5 rounded-full">
                                                    Current
                                                </div>
                                            )}
                                            {!isCurrent && <BookOpen className={`h-4 w-4 opacity-50 ${concept.isReviewed ? 'text-white' : 'text-muted-foreground'}`} />}
                                        </div>
                                    </Button>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>
            </DialogContent>
        </Dialog>
    );
}
