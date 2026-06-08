# Mobile General Chat - Mockup

## Overview

Interactive HTML mockup for the **mobile General Chat** (Research & Tutor Companion) UI. This mockup demonstrates a **distinct mobile design**—not just responsive—aligned with the AI Revision Chat styling for consistency across student chat screens.

## File

**`mobile-general-chat-mockup.html`**

## Design Approach

- **Distinct mobile UI**: Separate layout and interaction patterns from desktop (sidebar + chat).
- **Consistency with AI Revision Chat**: Uses the same visual language as `MobileAIRevisionChat`:
  - `brand-gradient` header (blue-to-purple)
  - Rounded message bubbles (`rounded-2xl`)
  - User messages: `bg-blue-600 text-white`
  - AI messages: `bg-white` with shadow and border
  - Checkpoint / intent discovery: `bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400`
  - Fixed input at bottom with voice button

## Views

### View 1: Thread List (Entry)

- **Header**: Brand gradient, close (X) button, title "Research & Tutor Companion"
- **New Chat**: Full-width primary button
- **Recent Chats**: Card list with title, timestamp, authenticity score badge
- **Archived**: Collapsible section with archived threads
- **Interaction**: Tap a thread or "New Chat" to open the chat view

### View 2: Chat View

- **Header**: Brand gradient, back arrow (to thread list), thread title, bot icon
- **Messages**: Scrollable area with:
  - AI intent discovery message (checkpoint style)
  - User message (blue bubble)
  - AI response (white bubble)
  - Typing indicator
- **Input**: Fixed at bottom, rounded input, voice button, send button

## How to View

1. Open `mobile-general-chat-mockup.html` in a browser.
2. **Thread list**: Default view; tap "New Chat" or any thread.
3. **Chat view**: Tap the back arrow to return to the thread list.

## Styling Reference

| Element           | Style                                                                 |
|-------------------|-----------------------------------------------------------------------|
| Header            | `brand-gradient` (matches `index.css`)                                |
| User message      | `bg-blue-600 text-white rounded-2xl p-4 ml-8`                        |
| AI message        | `bg-white rounded-2xl p-4 shadow-sm border border-gray-100`         |
| Checkpoint/Intent | `bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400` |
| Input             | `bg-gray-100 rounded-2xl px-4 py-3`                                  |
| Send button       | `bg-blue-600 rounded-full`                                           |

## Implementation

Implemented in February 2025. Key components:

- `src/pages/student/MobileGeneralChatPage.tsx` – Thread list + chat views
- `src/components/chat/MobileGeneralChatInterface.tsx` – Messages + input
- `src/components/chat/MobileGeneralChatMessage.tsx` – Mobile message styling
- `src/components/chat/MobileGeneralChatInput.tsx` – Mobile input styling
- `src/components/chat/ChatOverlay.tsx` – Conditional render based on `useResponsiveLayout().isMobile`

---

**Status**: Implemented  
**Last Updated**: February 2025  
**Related**: `MobileAIRevisionChat`, `GeneralChatPage`, `guided-chat-overlay-mobile.html`
