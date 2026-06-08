import React from 'react';
import { ZoomableImage } from '@/components/ui/zoomable-image';

/**
 * Simple markdown renderer for chat messages
 * Supports: **bold**, *italic*, `code`, bullet points, numbered lists
 */
export const renderMarkdown = (text: string): React.ReactNode => {
  if (!text) return null;

  // Remove bubble tag headers (emoji-based section markers)
  const bubbleTagPatterns = [
    /^[\s]*📚[\s]*Concept Name[\s]*$/gim,
    /^[\s]*💡[\s]*Explanation[\s]*$/gim,
    /^[\s]*✨[\s]*Examples[\s]*$/gim,
    /^[\s]*Let me explain this concept again in a different way:[\s]*$/gim,
    // Generic pattern for any emoji followed by a capitalized word
    /^[\s]*[📚💡✨🎯🎉🔍][\s]*[A-Z][a-zA-Z\s]*[\s]*$/gm,
  ];

  let cleanedText = text;
  bubbleTagPatterns.forEach(pattern => {
    cleanedText = cleanedText.replace(pattern, '');
  });

  // Remove excessive blank lines that may result from removing headers
  cleanedText = cleanedText.replace(/\n{3,}/g, '\n\n');

  // Split text into lines for processing lists
  const lines = cleanedText.split('\n');
  const elements: React.ReactNode[] = [];
  let currentParagraph: string[] = [];
  let listItems: string[] = [];
  let listType: 'bullet' | 'numbered' | null = null;

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      elements.push(
        <p key={`p-${elements.length}`} className="mb-2 last:mb-0 leading-normal">
          {currentParagraph.map((line, i) => (
            <span key={i}>
              {processInlineMarkdown(line)}
              {i < currentParagraph.length - 1 && <br />}
            </span>
          ))}
        </p>
      );
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      const ListTag = listType === 'numbered' ? 'ol' : 'ul';
      const listStyle = listType === 'numbered' ? 'list-decimal' : 'list-disc';
      elements.push(
        <ListTag key={`list-${elements.length}`} className={`ml-4 mt-1 mb-2 space-y-1 ${listStyle} pl-2 text-foreground`}>
          {listItems.map((item, idx) => (
            <li key={idx} className="text-sm pl-1 leading-normal">
              {processInlineMarkdown(item)}
            </li>
          ))}
        </ListTag>
      );
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((line, index) => {
    // Check for bullet points
    const bulletMatch = line.match(/^[\s]*[•▪◦\-\*]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      if (listType !== 'bullet') {
        flushList();
        listType = 'bullet';
      }
      listItems.push(bulletMatch[1]);
      return;
    }

    // Check for numbered lists
    const numberedMatch = line.match(/^[\s]*\d+[\.\)]\s+(.+)$/);
    if (numberedMatch) {
      flushParagraph();
      if (listType !== 'numbered') {
        flushList();
        listType = 'numbered';
      }
      listItems.push(numberedMatch[1]);
      return;
    }

    // Check for headings
    const headingMatch = line.match(/^[\s]*(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();

      const level = headingMatch[1].length;
      const content = headingMatch[2];

      // Styling for headings
      let className = "font-bold text-foreground";
      let Component: keyof JSX.IntrinsicElements = 'h3'; // Default to h3 for safety

      if (level === 1) {
        className = "text-base font-bold mb-2 mt-4 text-foreground";
        Component = 'h1';
      } else if (level === 2) {
        className = "text-sm font-bold mt-3 mb-1 text-foreground";
        Component = 'h2';
      } else {
        className = "text-sm font-semibold mt-2 mb-0 text-foreground";
        Component = `h${level}` as keyof JSX.IntrinsicElements;
      }

      elements.push(
        <Component key={`heading-${elements.length}`} className={className}>
          {processInlineMarkdown(content)}
        </Component>
      );
      return;
    }

    // Regular line
    flushList();

    // Empty line = paragraph break
    if (line.trim() === '') {
      if (currentParagraph.length > 0) {
        flushParagraph();
      } else if (index < lines.length - 1) {
        // Only add break if we saw consecutive empty lines
        elements.push(<div key={`br-${elements.length}`} className="h-2" />);
      }
    } else {
      currentParagraph.push(line);
    }
  });

  // Flush remaining content
  flushList();
  flushParagraph();

  return <div>{elements}</div>;
};

/**
 * Process inline markdown formatting within a line
 */
const processInlineMarkdown = (text: string): React.ReactNode => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;

  // Match patterns: **bold**, *italic*, `code`, __underline__
  const patterns = [
    { regex: /\*\*(.+?)\*\*/g, component: 'strong', className: 'font-bold' },
    { regex: /__(.+?)__/g, component: 'strong', className: 'font-bold' },
    { regex: /\*(.+?)\*/g, component: 'em', className: 'italic' },
    { regex: /_(.+?)_/g, component: 'em', className: 'italic' },
    { regex: /`(.+?)`/g, component: 'code', className: 'bg-gray-100 px-1 py-0.5 rounded text-xs font-mono' },
  ];

  // Combine all patterns into one
  const combinedRegex = new RegExp(
    patterns.map(p => p.regex.source).join('|'),
    'g'
  );

  let match;
  const matches: Array<{ index: number; length: number; content: string; type: number }> = [];

  // Find all matches
  while ((match = combinedRegex.exec(text)) !== null) {
    const matchedText = match[0];
    const patternIndex = patterns.findIndex(p => new RegExp(p.regex).test(matchedText));

    if (patternIndex !== -1) {
      matches.push({
        index: match.index,
        length: matchedText.length,
        content: match[patternIndex + 1],
        type: patternIndex,
      });
    }
  }

  // Sort matches by index
  matches.sort((a, b) => a.index - b.index);

  // Build the result
  matches.forEach((match) => {
    // Add text before this match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    // Add formatted text
    const pattern = patterns[match.type];
    const Component = pattern.component as keyof JSX.IntrinsicElements;
    parts.push(
      <Component key={`md-${keyCounter++}`} className={pattern.className}>
        {match.content}
      </Component>
    );

    lastIndex = match.index + match.length;
  });

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  // Use span instead of Fragment so browser extensions (e.g. data-lov-id) cannot forward invalid props to React.Fragment
  return parts.length > 0 ? <span>{parts}</span> : text;
};
/**
 * Resolve image src from a MongoDB image document, handling both schemas:
 *
 * Schema A (older, chapter_8-style):
 *   storage_type: "base64", image_data: "...", image_url: null | string
 *
 * Schema B (newer, chapter_9-style / metadata_only):
 *   storage_type: "metadata_only", jpg_filename: "image_4.jpg", image_url: missing
 *
 * @param imageData - Raw image doc from backend (any-typed to handle both schemas)
 * @param apiBaseUrl - Base URL of the backend to construct jpg_filename URLs
 */
export function resolveImageSrc(imageData: Record<string, any>, apiBaseUrl?: string): string {
  const mime = imageData.mime_type || 'image/png';

  // Priority 1: any non-empty image_data is base64 — works for BOTH storage_type values
  // (Schema A uses storage_type "base64", Schema B uses "metadata_only" but still has image_data)
  if (imageData.image_data && typeof imageData.image_data === 'string' && imageData.image_data.length > 0) {
    return `data:${mime};base64,${imageData.image_data}`;
  }

  // Priority 2: explicit image_url (present in Schema A, may be null)
  if (imageData.image_url) {
    return imageData.image_url as string;
  }

  // Priority 3: jpg_filename (present in Schema B / metadata_only, when image_data is absent)
  if (imageData.jpg_filename) {
    const base = apiBaseUrl || (import.meta as any).env?.VITE_API_BASE_URL || '';
    return `${base}/images/${imageData.jpg_filename}`;
  }

  // No usable source
  return '';
}

/**
 * Process text containing image markers and replace them with actual images.
 * Supports both MongoDB image schemas (base64/image_url and metadata_only/jpg_filename).
 * @param text - Text containing markers like [image_tag:fig_8_4_a]
 * @param images - Array of image metadata from backend (either schema shape)
 * @param apiBaseUrl - Optional backend base URL, used to build jpg_filename URLs
 * @returns JSX with images embedded
 */
export const processTextWithImages = (
  text: string,
  images: Array<Record<string, any>>,
  apiBaseUrl?: string
): React.ReactNode => {
  if (!text) return null;
  if (!images || images.length === 0) {
    // No images, just render markdown normally
    return renderMarkdown(text);
  }

  // Regular expression to match image markers: [image_tag:tag_name]
  const imageMarkerRegex = /\[image_tag:([^\]]+)\]/g;

  // Split text by image markers
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;

  let match;
  while ((match = imageMarkerRegex.exec(text)) !== null) {
    const imageTag = match[1];
    const matchIndex = match.index;

    // Add text before this image marker
    if (matchIndex > lastIndex) {
      const textBefore = text.substring(lastIndex, matchIndex);
      parts.push(
        <span key={`text-${keyCounter++}`}>
          {renderMarkdown(textBefore)}
        </span>
      );
    }

    // Find the corresponding image — match on image_tag field (both schemas have it)
    const imageData = images.find(img => img.image_tag === imageTag);

    if (imageData) {
      const imgSrc = resolveImageSrc(imageData, apiBaseUrl);

      // Prefer alt_text; fall back to caption for older schema docs
      const altText = imageData.alt_text || imageData.caption || imageTag;
      const caption = imageData.caption || imageData.alt_text || '';

      parts.push(
        <div key={`img-${keyCounter++}`} className="my-4 flex flex-col items-center">
          {imgSrc ? (
            <ZoomableImage
              src={imgSrc}
              alt={altText}
              className="h-64 w-auto rounded-lg shadow-sm object-contain"
              imageClassName="h-full w-auto object-contain rounded-lg shadow-sm"
            />
          ) : (
            // Graceful fallback when no src can be resolved
            <div className="h-32 w-48 flex items-center justify-center rounded-lg bg-gray-100 text-gray-400 text-xs text-center p-2">
              Image unavailable
              <br />
              <span className="font-mono opacity-70">{imageTag}</span>
            </div>
          )}
          {caption && (
            <p className="text-sm text-gray-600 mt-2 italic text-center">
              {caption}
            </p>
          )}
        </div>
      );
    } else {
      // Image not found, keep the marker as is
      parts.push(
        <span key={`missing-${keyCounter++}`} className="text-red-500">
          [Missing image: {imageTag}]
        </span>
      );
    }

    lastIndex = matchIndex + match[0].length;
  }

  // Add remaining text after last image
  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    parts.push(
      <span key={`text-${keyCounter++}`}>
        {renderMarkdown(textAfter)}
      </span>
    );
  }

  return <div className="content-with-images">{parts}</div>;
};