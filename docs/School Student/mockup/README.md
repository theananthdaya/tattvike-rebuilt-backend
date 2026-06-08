# Guided Chat Overlay Mockups

## Overview
Interactive HTML mockups demonstrating the Guided Chat overlay functionality for both desktop and mobile views.

## Files

### 1. `guided-chat-overlay-desktop.html`
**Desktop Mockup** showing:
- Main dashboard with sidebar (matches actual UI implementation)
- **Chat button in sidebar** (Primary navigation section) - accessible from any screen
- Full-screen chat overlay with slide-in animation from right
- Chat sidebar for thread management
- Smooth transition animations

**Key Features:**
- Chat button placed in sidebar navigation (after Schedule, before "More" section)
- Chat overlay covers entire screen (including main sidebar)
- Slide-in animation from right (300ms)
- Backdrop with fade animation
- ESC key to close
- Click backdrop to close
- Matches actual sidebar design with "Main" and "More" sections

### 2. `guided-chat-overlay-mobile.html`
**Mobile Mockup** showing:
- Mobile dashboard view
- Floating action button (FAB) in bottom-right
- Full-screen chat overlay with slide-up animation
- Threads sidebar that slides in from left (toggleable)
- Bottom navigation bar

**Key Features:**
- Floating button with subtle float animation
- Slide-up animation from bottom (300ms)
- Threads sidebar toggle (hamburger menu)
- Backdrop with fade animation
- ESC key to close
- Click backdrop to close

## How to View

1. Open the HTML files in a modern web browser
2. Click the "Open Chat" button (desktop) or floating button (mobile)
3. Observe the smooth transition animations
4. Click the X button or backdrop to close
5. Press ESC key to close

## Design Decisions

### Desktop
- **Chat Button Placement**: In sidebar navigation (Primary section, after Schedule)
- **Animation**: Slide in from right (feels like a side panel)
- **Layout**: Chat sidebar (320px) + Main chat area (flex-1)
- **UI Match**: Matches actual RoleSidebar implementation with proper styling

### Mobile
- **Floating Button**: Bottom-right, above bottom navigation (with float animation)
- **Animation**: Slide up from bottom (native mobile feel)
- **Threads Sidebar**: Hidden by default, toggles via hamburger menu
- **Layout**: Full-screen chat with collapsible threads sidebar
- **UI Match**: Matches actual MobileDashboard with gradient welcome header

### Animations
- **Open**: 300ms ease-out
- **Close**: 300ms ease-in
- **Backdrop**: Fade in/out
- **Floating Button**: Subtle float animation (3s loop)

## Next Steps

After approval of mockups:
1. Update documentation
2. Remove mode preference tables/logic
3. Update database schema
4. Implement overlay components
5. Add transition animations
6. Update routing

