import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchContentRef,
} from 'react-zoom-pan-pinch';

interface ImageZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  altText?: string;
  caption?: string;
}

export const ImageZoomModal = ({
  isOpen,
  onClose,
  imageSrc,
  altText,
  caption,
}: ImageZoomModalProps) => {
  const transformRef = useRef<ReactZoomPanPinchContentRef>(null);
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setRotation(0);
      setScale(1);
      transformRef.current?.resetTransform();
    }
  }, [isOpen]);

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
    transformRef.current?.resetTransform();
  };

  const handleReset = () => {
    setRotation(0);
    setScale(1);
    transformRef.current?.resetTransform();
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="p-0 gap-0 max-w-3xl w-[90vw] overflow-hidden rounded-xl shadow-2xl border-0">

        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 bg-gray-900 border-b border-white/10">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => transformRef.current?.zoomOut(0.25)}
              className="h-8 w-8 text-white hover:bg-white/15"
              disabled={scale <= 0.5}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>

            <span className="text-white text-xs font-medium min-w-[42px] text-center tabular-nums">
              {Math.round(scale * 100)}%
            </span>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => transformRef.current?.zoomIn(0.25)}
              className="h-8 w-8 text-white hover:bg-white/15"
              disabled={scale >= 5}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>

            <div className="h-5 w-px bg-white/25 mx-1" />

            <Button
              variant="ghost"
              size="icon"
              onClick={handleRotate}
              className="h-8 w-8 text-white hover:bg-white/15"
            >
              <RotateCw className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-8 text-white hover:bg-white/15 text-xs px-2"
            >
              Reset
            </Button>
          </div>

          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </div>

        {/* Image area */}
        <div className="bg-gray-100 dark:bg-gray-800" style={{ height: '65vh' }}>
          <TransformWrapper
            ref={transformRef}
            initialScale={1}
            minScale={0.5}
            maxScale={5}
            wheel={{ step: 0.1 }}
            doubleClick={{ step: 1.5 }}
            pinch={{ step: 5 }}
            onTransformed={(_, state) => setScale(state.scale)}
            centerOnInit
          >
            <TransformComponent
              wrapperStyle={{ width: '100%', height: '100%' }}
              contentStyle={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={imageSrc}
                alt={altText || 'Zoomed image'}
                draggable={false}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  transform: `rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease',
                  userSelect: 'none',
                }}
              />
            </TransformComponent>
          </TransformWrapper>
        </div>

        {/* Caption */}
        {caption && (
          <div className="px-4 py-2 bg-gray-900 text-center">
            <p className="text-white/80 text-xs">{caption}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
