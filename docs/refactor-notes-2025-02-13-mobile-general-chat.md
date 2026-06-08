# Refactor Note: Mobile General Chat Implementation

**Date**: 2025-02-13

## Reason

Implement a **distinct mobile UI** for the General Chat (Research & Tutor Companion), not just responsive. Student screens should have separate desktop and mobile designs, consistent with `SubjectDetailPage` (MobileLessonsView vs DesktopLessonsView) and `TopicPage` (MobileTopicRevision vs desktop layout).

## Pattern Used

- `useResponsiveLayout().isMobile` (width <= 480) to switch between desktop and mobile
- `ChatOverlay` conditionally renders `MobileGeneralChatPage` or `GeneralChatPage`
- Mobile styling aligned with `MobileAIRevisionChat` (brand-gradient, rounded-2xl, blue-600 user bubbles)

## Files Changed

### Created

- `src/components/chat/MobileGeneralChatMessage.tsx` – Mobile-styled message bubble
- `src/components/chat/MobileGeneralChatInput.tsx` – Mobile-styled input (single-line, fixed bottom)
- `src/components/chat/MobileGeneralChatInterface.tsx` – Mobile chat area (messages + input)
- `src/pages/student/MobileGeneralChatPage.tsx` – Mobile page (thread list + chat views)

### Modified

- `src/components/chat/ChatOverlay.tsx` – Conditional render; hide overlay close button on mobile
- `docs/functional-spec.md` – Note on mobile General Chat
- `docs/School Student/mockup/MOBILE_GENERAL_CHAT_MOCKUP_README.md` – Status and implementation reference

## Behavior

- **Desktop**: Unchanged – sidebar + main chat layout, overlay close button visible
- **Mobile**: Thread list view (entry) → tap thread or New Chat → chat view → back arrow to thread list. Header X closes overlay. No overlay close button (mobile header handles it)
