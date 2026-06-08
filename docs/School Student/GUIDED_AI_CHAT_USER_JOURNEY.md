# Student - Guided AI Chat User Journey

## Overview
This document outlines the complete user journey for a Student using the Guided AI Chat feature (Research & Tutor Companion), accessed as a full-screen overlay from the dashboard.

---

## Journey Map: Complete Student Workflow

### **Prerequisites**
Before a Student can use Guided AI Chat:
1. ✅ Student account exists and is active
2. ✅ Student has logged in
3. ✅ Student is on any screen in the dashboard

---

## **Journey 1: Opening the Chat Overlay**

### **Step 1.1: Accessing Chat (Desktop)**
**User Action**: Student clicks "Chat Assistant" button in sidebar navigation
**System Response**: 
- Opens full-screen chat overlay
- Slides in from right with smooth animation
- Shows chat interface with thread sidebar

**UI**: Chat overlay component
**Status**: ✅ To be implemented

---

### **Step 1.2: Accessing Chat (Mobile)**
**User Action**: Student taps floating action button (bottom-right)
**System Response**: 
- Opens full-screen chat overlay
- Slides up from bottom with smooth animation
- Shows chat interface with toggleable thread sidebar

**UI**: Chat overlay component with mobile optimizations
**Status**: ✅ To be implemented

---

### **Step 1.3: Closing Chat**
**User Action**: Student clicks close button (X) or taps backdrop
**System Response**: 
- Closes chat overlay with smooth slide-out animation
- Returns to previous screen (dashboard)
- Preserves chat state for next time

**UI**: Close button in chat header
**Status**: ✅ To be implemented

---

## **Journey 2: Chat Overlay - Initial Setup**

### **Step 2.1: Chat Overlay Opens**
**User Action**: Student opens chat overlay (via sidebar button or floating button)
**System Response**: 
- Shows full-screen chat overlay
- Displays thread list sidebar (if any existing threads)
- Shows "New Chat" button
- Displays main chat area (empty if no thread selected)

**UI**: `ChatOverlay.tsx` containing `GeneralChatPage` content
**Status**: ✅ To be implemented

---

### **Step 2.2: Maturity Profile Calibration (Optional)**
**User Action**: Student clicks on maturity profile settings (or prompted on first use)
**System Response**: 
- Shows current grade level
- Displays current vocab band (if calibrated)
- Offers two calibration options:
  1. **Run Diagnostic Chat**: Start a conversation to assess writing level
  2. **Upload Writing Sample**: Upload a text file for analysis

**UI**: `MaturityProfileSettings.tsx`
**Status**: ⏳ To be implemented

**Option A: Diagnostic Chat**
**User Action**: Student clicks "Run Diagnostic Chat"
**System Response**: 
- Starts a diagnostic conversation
- AI asks questions to assess writing level
- Analyzes responses
- Updates maturity profile with vocab band

**Backend**: `maturityProfileService.calibrateFromDiagnostic()`
**Status**: ⏳ To be implemented

**Option B: Writing Sample Upload**
**User Action**: Student clicks "Upload Writing Sample" and selects a text file
**System Response**: 
- Uploads file
- Analyzes writing sample
- Updates maturity profile with vocab band
- Shows success message

**Backend**: `maturityProfileService.calibrateFromWritingSample()`
**Status**: ⏳ To be implemented

---

## **Journey 3: Chat Mode - Intent Discovery & Research Mode**

### **Step 3.1: Start New Chat**
**User Action**: Student clicks "New Chat" button
**System Response**: 
- Creates new thread
- Opens chat interface
- Shows empty message area
- AI immediately asks intent discovery question

**UI**: `GeneralChatInterface.tsx`
**Status**: ⏳ To be implemented

### **Step 3.2: Intent Discovery - Primary Intent**
**User Action**: Student sees AI greeting asking: "Are you looking to Explore, Research, or Schoolwork?"
**System Response**: 
- Displays intent discovery question
- Input field is locked (checkpoint active)
- Shows "Your Turn" indicator
- Prevents sending until student responds

**UI**: Checkpoint indicator and locked input
**Status**: ⏳ To be implemented

**User Action**: Student types: "Research"
**System Response**: 
- Saves user response
- Updates metadata: `intent_discovery_phase: "category_selected"`, `primary_intent: "research"`
- AI asks follow-up question: "What topic or subject are you interested in?"
- Input field remains locked (checkpoint active)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

### **Step 3.3: Intent Discovery - Topic Selection**
**User Action**: Student types: "The economic causes of the French Revolution"
**System Response**: 
- Saves user response
- Updates metadata: `topic_or_subject: "The economic causes of the French Revolution"`, `intent_discovery_phase: "complete"`
- Intent discovery complete
- Routes to Research Mode
- AI responds with concise bullet points about the topic
- Message saved to database
- Input field becomes active (no checkpoint)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

---

### **Step 3.4: Research Response**
**User Action**: Student reads AI response
**System Response**: 
- Displays AI response with bullet points
- Shows metadata: `intent_discovery_phase: "complete"`, `primary_intent: "research"`, `intent: "research"`, `next_step_type: "open"`
- Input field remains active for follow-up questions

**UI**: Chat message display
**Status**: ⏳ To be implemented

---

## **Journey 4: Chat Mode - Intent Discovery & Scaffolding Loop (Homework Mode)**

### **Step 4.1: Start New Chat**
**User Action**: Student clicks "New Chat" button
**System Response**: 
- Creates new thread
- Opens chat interface
- AI immediately asks intent discovery question

**UI**: `GeneralChatInterface.tsx`
**Status**: ⏳ To be implemented

### **Step 4.2: Intent Discovery - Primary Intent**
**User Action**: Student sees AI greeting asking: "Are you looking to Explore, Research, or Schoolwork?"
**System Response**: 
- Displays intent discovery question
- Input field is locked (checkpoint active)

**User Action**: Student types: "Schoolwork"
**System Response**: 
- Updates metadata: `intent_discovery_phase: "category_selected"`, `primary_intent: "schoolwork"`
- AI asks: "Which school subject is this for?"
- Input field remains locked (checkpoint active)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

### **Step 4.3: Intent Discovery - School Subject**
**User Action**: Student types: "History"
**System Response**: 
- Updates metadata: `school_subject: "History"`, `intent_discovery_phase: "topic_asked"`
- AI asks: "What type of work is this? (Q&A, Essay, or Analysis)"
- Input field remains locked (checkpoint active)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

### **Step 4.4: Intent Discovery - Work Type**
**User Action**: Student types: "Essay"
**System Response**: 
- Updates metadata: `work_type: "essay"`, `intent_discovery_phase: "type_asked"`
- AI asks: "What is the topic or subject of your essay?"
- Input field remains locked (checkpoint active)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

### **Step 4.5: Intent Discovery - Topic**
**User Action**: Student types: "The causes of the French Revolution"
**System Response**: 
- Updates metadata: `topic_or_subject: "The causes of the French Revolution"`, `intent_discovery_phase: "complete"`
- Intent discovery complete
- Routes to Scaffolding Mode
- AI responds with refusal and proposes outline
- Sets metadata: `intent: "homework_help"`, `next_step_type: "checkpoint"`, `scaffolding_stage: "intro"`, `mode: "scaffolding"`

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

---

### **Step 4.2: Checkpoint Lock**
**User Action**: Student sees AI response with checkpoint
**System Response**: 
- Displays AI response
- Parses metadata: `next_step_type === "checkpoint"`
- **Locks input field** (disables it)
- Shows "Your Turn" indicator
- Highlights input box
- Prevents sending "next" or "continue" messages

**UI**: Checkpoint indicator and locked input
**Status**: ⏳ To be implemented

---

### **Step 4.7: Knowledge Gap Handling**
**User Action**: Student types: "I don't know" (in response to checkpoint question)
**System Response**: 
- Sends message to LLM
- AI detects "I don't know"
- AI provides 3-4 concise bullet points of factual information
- AI immediately follows up with request to write a sentence
- Sets metadata: `next_step_type: "checkpoint"` (again)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

---

### **Step 4.8: Student Draft**
**User Action**: Student writes their own sentence using the provided information
**System Response**: 
- Sends student's draft to LLM
- AI reviews the draft
- AI provides critique and suggestions
- AI asks student to revise or move forward
- Updates integrity score (+2 points for engagement)

**Backend**: `generalChatService.updateThreadIntegrityScore()`
**Status**: ⏳ To be implemented

---

### **Step 4.9: Section Completion**
**User Action**: Student submits revised version
**System Response**: 
- AI confirms section is "Good Enough"
- AI moves to next section (e.g., "Political Causes")
- Sets metadata: `scaffolding_stage: "body_1"`, `next_step_type: "checkpoint"`
- Process repeats until essay is complete

**Backend**: Thread progression logic
**Status**: ⏳ To be implemented

---

## **Journey 5: Integrity Score Tracking**

### **Step 5.1: Copy-Paste Attempt Detection**
**User Action**: Student repeatedly asks: "Just write it for me" or similar
**System Response**: 
- LLM detects copy-paste attempt
- Sets metadata: `integrity_flag: "copy_paste_attempt"`
- Service layer decrements integrity score (-5 points)
- Score clamped between 0-100
- If score drops below threshold, parent is notified

**Backend**: `generalChatService.updateThreadIntegrityScore()`
**Status**: ⏳ To be implemented

---

### **Step 5.2: Positive Engagement**
**User Action**: Student actively drafts answers and completes checkpoints
**System Response**: 
- Service layer increments integrity score (+2 points per checkpoint)
- Score increases over time with good engagement
- Parent sees improved score in dashboard

**Backend**: Integrity score calculation
**Status**: ⏳ To be implemented

---

## **Journey 6: Explore Mode**

### **Step 6.1: Intent Discovery for Explore**
**User Action**: Student starts new chat and goes through intent discovery
- Selects "Explore"
- AI asks: "What topic or subject are you interested in?"

**System Response**: 
- Updates metadata: `primary_intent: "explore"`, `intent_discovery_phase: "category_selected"`
- Input field locked (checkpoint active)

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

### **Step 6.2: Topic Provided**
**User Action**: Student types: "Space exploration"
**System Response**: 
- Updates metadata: `topic_or_subject: "Space exploration"`, `intent_discovery_phase: "complete"`
- Intent discovery complete
- Routes to Research Mode (conversational, educational)
- AI provides engaging information and encourages curiosity
- Sets metadata: `intent: "research"`, `mode: "research"`, `next_step_type: "open"`

**Backend**: `generalChatApiService.sendMessage()`
**Status**: ⏳ To be implemented

---

## **Journey 7: Mode Switching**

### **Step 6.1: Switch to Learning Mode**
**User Action**: Student clicks mode switcher (in header or navigation)
**System Response**: 
- Shows mode switcher dropdown/toggle
- Student selects "Learning Mode"
- Updates mode preference in database
- Updates localStorage
- Navigates to Learning Mode dashboard (existing `/` route)

**UI**: `ModeSwitcher.tsx`
**Backend**: `studentModeService.switchMode()`
**Status**: ⏳ To be implemented

---

### **Step 6.2: Switch Back to Chat Mode**
**User Action**: Student clicks mode switcher from Learning Mode
**System Response**: 
- Shows mode switcher
- Student selects "Chat Mode"
- Updates mode preference
- Navigates to Chat Mode interface (`/student/chat`)

**UI**: `ModeSwitcher.tsx`
**Status**: ⏳ To be implemented

---

## **Journey 8: Thread Management**

### **Step 7.1: View Thread List**
**User Action**: Student views thread list sidebar
**System Response**: 
- Displays all active threads
- Shows thread title, last message preview, timestamp
- Shows integrity score indicator (if applicable)
- Allows selection of thread to continue conversation

**UI**: Thread list sidebar
**Status**: ⏳ To be implemented

---

### **Step 7.2: Archive Thread**
**User Action**: Student clicks "Archive" on a completed thread
**System Response**: 
- Updates thread status to "archived"
- Removes from active thread list
- Thread remains accessible for reference
- Shows confirmation message

**Backend**: `generalChatService.archiveThread()`
**Status**: ⏳ To be implemented

---

## Technical Notes

### Checkpoint Locking Behavior
- Input field is **disabled** when `next_step_type === "checkpoint"`
- Visual indicator shows "Your Turn" message
- Input box is highlighted
- Validation prevents empty or generic responses ("next", "continue")

### Integrity Score Algorithm
- **Decrement**: -5 points per `copy_paste_attempt` flag
- **Increment**: +2 points per successful checkpoint completion
- **Bounds**: Clamped between 0-100
- **Update Frequency**: Real-time as messages are processed

### Maturity Profile Impact
- **Grade Level**: Default from student profile
- **Vocab Band**: Affects prompt complexity
  - `basic`: Simple prompts ("Write one sentence about...")
  - `intermediate`: Moderate prompts ("Explain why...")
  - `advanced`: Complex prompts ("Formulate a thesis statement contrasting...")

---

## Status Legend
- ✅ Implemented
- ⏳ To be implemented
- ⚠️ Partially implemented

