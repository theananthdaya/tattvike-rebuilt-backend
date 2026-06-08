/**
 * Formats a timestamp for chat messages in a user-friendly way
 * @param timestamp - The timestamp to format
 * @returns A formatted string like "Just now", "2 minutes ago", "1 hour ago", etc.
 */
export function formatChatTimestamp(timestamp: Date): string {
  const now = new Date();
  
  // Convert GMT timestamp to local time for accurate comparison
  const localTimestamp = new Date(timestamp.getTime() - (timestamp.getTimezoneOffset() * 60000));
  const diffInSeconds = Math.floor((now.getTime() - localTimestamp.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} week${diffInWeeks === 1 ? '' : 's'} ago`;
  }
  
  // For older messages, show the date
  return timestamp.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: timestamp.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}
