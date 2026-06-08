import { useEffect } from 'react';

/**
 * Hook to scroll to top when a page/component mounts
 * Useful for ensuring users start at the top of new content
 */
export function usePageEnterScrollTop() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
}
