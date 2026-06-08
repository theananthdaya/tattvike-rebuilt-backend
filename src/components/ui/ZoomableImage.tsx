import React from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

interface ZoomableImageProps {
  src: string;
  alt?: string;
  style?: React.CSSProperties;
  className?: string;
}

const ZoomableImage: React.FC<ZoomableImageProps> = ({ src, alt = "", style, className }) => (
  <div style={{ width: "100%", height: "100%", ...style }} className={className}>
    <TransformWrapper
      initialScale={1}
      minScale={0.5}
      maxScale={5}
      wheel={{ step: 0.1 }}
      doubleClick={{ disabled: false, step: 1.5 }}
      pinch={{ step: 5 }}
      panning={{ velocityDisabled: true }}
    >
      <TransformComponent>
        <img
          src={src}
          alt={alt}
          style={{ width: "100%", height: "auto", display: "block" }}
          draggable={false}
        />
      </TransformComponent>
    </TransformWrapper>
  </div>
);

export default ZoomableImage;
