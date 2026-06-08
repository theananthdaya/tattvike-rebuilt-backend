# Conversational UI Overlay - Interactive Mockups

## Overview
Interactive HTML mockups demonstrating the Conversational UI overlay flow for both desktop and mobile views. These mockups show the complete user journey from login to topic selection.

## Files

### 1. `conversational-ui-overlay-desktop.html`
**Desktop Mockup** showing:
- Student dashboard with sidebar navigation
- **Auto-opening overlay** after login (simulated)
- **3/4 screen centered overlay** with semi-transparent backdrop
- Text input mode (voice disabled in Phase 1)
- Conversation flow: Greeting → Recommendations → Selection → Navigation

**Key Features:**
- **3/4 screen overlay** centered on page (not full-screen)
- **Semi-transparent backdrop** showing underlying dashboard
- **Text input mode** with send button
- **Sound wave animation** during AI processing
- **Single text display** (replaces previous response)
- Clickable recommendation cards (top 5)
- Hierarchical path display for matched items
- Smooth animations

### 2. `conversational-ui-overlay-mobile.html`
**Mobile Mockup** showing:
- Mobile dashboard view
- **Auto-opening overlay** after login (simulated)
- **3/4 screen centered overlay** with rounded corners
- Text input mode (voice disabled in Phase 1)
- Touch-optimized interface

**Key Features:**
- **3/4 screen overlay** centered with rounded corners
- **Semi-transparent backdrop** showing underlying dashboard
- **Text input mode** with send button
- **Sound wave animation** during AI processing
- **Single text display** (replaces previous response)
- Mobile-friendly recommendation cards (top 5, compact)
- Hierarchical path display for matched items
- Bottom navigation bar (hidden when overlay open)

## How to View

1. Open the HTML files in a modern web browser
2. The overlay will automatically open after 0.5 seconds (simulating login)
3. Interact with the mockup:
   - **Click recommendation cards** to select topics
   - **Type topic/subject/lesson name** in text input
   - **Press Send or Enter** to search
   - **Select from matched items list** (if multiple matches)
   - **Click X or backdrop** to close overlay
   - **Press ESC** (desktop) to close overlay
   - **Click "Converse" button** on dashboard to reopen overlay

## Flow Demonstration

### Desktop Flow:
1. Dashboard loads → Shows subject progress and recommendations
2. Overlay auto-opens → **3/4 screen centered** with fade-in animation
3. Sound wave animation → AI greeting appears → "Hi Sathwave! How are you today? 😊"
4. Recommendations shown → Top 5 in compact list → "Choose from my below Recommendations or tell me what you want to learn today."
5. User can:
   - Click recommendation card → Confirmation → Navigation
   - Type topic/subject/lesson name → Sound wave → Matches shown → Select → Confirmation → Navigation
   - If 0 matches → Error message → Recommendations reappear
   - If 1 match → Confirmation → Auto-navigate after 2 seconds
   - If 2-5 matches → List with hierarchical paths → Select → Confirmation → Navigation
6. Overlay closes → Navigates based on match type (subject/lesson/topic page)

### Mobile Flow:
1. Mobile dashboard loads → Shows progress cards and recommendations
2. Overlay auto-opens → **3/4 screen centered** with rounded corners, fade-in animation
3. Sound wave animation → AI greeting appears → "Hi Sathwave! How are you today? 😊"
4. Recommendations shown → Top 5 in compact list → "Choose from my below Recommendations or tell me what you want to learn today."
5. User can:
   - Tap recommendation card → Confirmation → Navigation
   - Type topic/subject/lesson name → Sound wave → Matches shown → Select → Confirmation → Navigation
   - If 0 matches → Error message → Recommendations reappear
   - If 1 match → Confirmation → Auto-navigate after 2 seconds
   - If 2-5 matches → List with hierarchical paths → Select → Confirmation → Navigation
6. Overlay closes → Navigates based on match type (subject/lesson/topic page)

## Design Elements

### Text Input Mode (Phase 1):
- Text input field with placeholder "Type your message..."
- Send button (paper airplane icon)
- Always visible (voice disabled in Phase 1)

### Sound Wave Animation:
- Displayed when AI is processing/responding
- Shows activity indicator
- Replaced by text response when ready

### Recommendations Display:
- Compact list format (top 5 only)
- Clickable cards with hover/active states
- Shows topic title and brief reason
- Instruction text: "Choose from my below Recommendations or tell me what you want to learn today."
- Visual feedback on selection

### Matched Items Display:
- Shown when 2-5 matches found
- Hierarchical path display (e.g., "Chemistry -> The Atmosphere -> Atmospheric Composition")
- Shows match type (Subject/Lesson/Topic)
- Clickable cards for selection

### Conversation Flow:
- **Single text display**: Only current AI response visible (replaces previous)
- Centered text display
- Smooth fade-in animations
- Sound wave animation during processing
- No message history (keeps focus on current exchange)

## Interactive Features

- ✅ Auto-open overlay on page load (simulates login)
- ✅ 3/4 screen centered overlay with semi-transparent backdrop
- ✅ Clickable recommendation cards (top 5)
- ✅ Text input with Send button and Enter key support
- ✅ Sound wave animation during AI processing
- ✅ Single text display (replaces previous response)
- ✅ Hierarchical matching (subjects, lessons, topics)
- ✅ Hierarchical path display for matches
- ✅ Close overlay (X button top-left, backdrop click, ESC key)
- ✅ "Converse" button on dashboard to reopen overlay
- ✅ Smooth animations (fade-in, sound wave)
- ✅ Visual feedback (selection highlight, matched items list)

## Notes

- These are **interactive mockups** for visualization only
- **Voice input is disabled** in Phase 1 implementation (text-only mode)
- Navigation shows **alert** (in actual implementation, navigates to subject/lesson/topic page based on match type)
- All animations and interactions are functional
- Design matches the **implemented** specifications (3/4 screen, text-only, hierarchical matching)
- Mockups may show voice mode, but actual implementation uses text-only mode

## Testing Scenarios

1. **Recommendation Selection**: Click any recommendation card → Confirmation → Navigation
2. **Text Input - Single Match**: Type topic name → Sound wave → Confirmation → Auto-navigate
3. **Text Input - Multiple Matches**: Type ambiguous name → List shown → Select → Confirmation → Navigation
4. **Text Input - No Match**: Type invalid name → Error message → Recommendations reappear
5. **Hierarchical Path Display**: Type "atmosphere" → See paths like "Chemistry -> The Atmosphere"
6. **Close Overlay**: Click X (top-left), backdrop, or press ESC
7. **Reopen Overlay**: Click "Converse" button on dashboard → Journey resets
8. **Subject/Lesson Navigation**: Type subject or lesson name → Navigate to correct page type

---

**Status**: ✅ Implemented (Phase 1 Complete)  
**Last Updated**: January 2025  
**Note**: Mockups show voice mode, but actual implementation uses text-only mode in Phase 1
