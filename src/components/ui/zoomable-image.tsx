import React from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { X, ZoomIn } from 'lucide-react';

interface ZoomableImageProps {
    src: string;
    alt: string;
    className?: string; // Wrapper className
    imageClassName?: string; // Inner image className
    width?: string | number;
    height?: string | number;
}

export function ZoomableImage({ src, alt, className, imageClassName, width, height }: ZoomableImageProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <div className={cn("relative cursor-zoom-in group overflow-hidden rounded-lg", className)} style={{ width, height }}>
                    <img
                        src={src}
                        alt={alt}
                        className={cn("transition-transform duration-300 group-hover:scale-105", imageClassName)}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <ZoomIn className="w-8 h-8 text-white drop-shadow-md" />
                    </div>
                </div>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] w-full h-[90vh] p-0 border-none bg-transparent shadow-none flex items-center justify-center">
                <div className="relative w-full h-full flex items-center justify-center">
                    {/* Close button handled by Dialog primitive usually, but we can add overlay close or custom close if needed. 
                Shadcn DialogContent has a close button by default. 
                We might want to style it to be more visible on image.
            */}
                    <img
                        src={src}
                        alt={alt}
                        className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
