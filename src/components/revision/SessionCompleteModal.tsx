import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, RotateCcw, ArrowLeft } from 'lucide-react';

interface SessionCompleteModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    conceptName: string | null;
    onNextConcept: () => void;
    onBackToTopic: () => void;
    onRestart?: () => void;
    isConceptSwitching?: boolean;
}

export function SessionCompleteModal({
    isOpen,
    onOpenChange,
    conceptName,
    onNextConcept,
    onBackToTopic,
    onRestart,
    isConceptSwitching = false,
}: SessionCompleteModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                        Concept Mastered!
                    </DialogTitle>
                </DialogHeader>
                <div className="py-6 text-center">
                    <p className="text-lg font-medium mb-2">
                        Congratulations!
                    </p>
                    <p className="text-muted-foreground">
                        You have successfully revised <span className="font-semibold text-foreground">{conceptName || 'this concept'}</span>.
                    </p>
                </div>
                <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                    {onRestart && (
                        <Button variant="secondary" onClick={onRestart} className="w-full sm:w-auto">
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restart Concept
                        </Button>
                    )}
                    <Button variant="outline" onClick={onBackToTopic} className="w-full sm:w-auto">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Topic
                    </Button>
                    <Button onClick={onNextConcept} disabled={isConceptSwitching} className="w-full sm:w-auto">
                        {isConceptSwitching ? (
                            <>
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Loading...
                            </>
                        ) : (
                            <>
                                Next Concept
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
