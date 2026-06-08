
# Tattvik Guided AI Chat: Master Specification

## Section 1: Functional Specification

### 1.1 Overview

A "Guided General Chat" interface that functions as an interactive tutor. Unlike standard LLMs, this feature enforces a **Learning Loop**: it refuses to generate full submissions (essays, reports) in one go. Instead, it breaks complex tasks into small, manageable sections, supplies necessary research material when the student is stuck, and requires the student to draft content themselves before moving to the next section.

### 1.2 Core User Features

#### **A. The Chat Interface (Student View)**

* **Visual Identity:** Distinct from "Topic Revision" chats. Labeled "Research & Tutor Companion".
* **The Input Field:** Standard text input that "locks" (disables) when a specific Checkpoint question requires an answer.
* **Intent Discovery Flow:** Before starting any conversation, the AI asks clarifying questions to understand the student's intent:
  1. **Primary Intent:** Explore, Research, or Schoolwork?
  2. **For Explore/Research:** What topic or subject are you interested in?
  3. **For Schoolwork:** 
     - Which school subject? (History, Science, English, etc.)
     - What type of work? (Q&A, Essay, or Analysis)
     - **For Analysis:** What is the source type? (Text, Image, URL, Document, Audio, Video)
* **Smart Modes (Auto-Routed After Intent Discovery):**
1. **Research Mode:** For Explore/Research intents - AI answers directly with bullet points (concise).
2. **Scaffolding Mode:** For Essay schoolwork - AI enters the **Scaffolding Loop** (Refuse \rightarrow Plan \rightarrow Section 1 \rightarrow Review \rightarrow Section 2).
3. **Analysis Mode:** For Analysis schoolwork - AI guides step-by-step: Identify main idea → Find evidence → Formulate thesis → Write analysis.
4. **Q&A Mode:** For Q&A schoolwork - AI helps with understanding concepts and guides students to formulate their own answers.



#### **B. The Scaffolding Loop (The "Anti-Cheat" Engine)**

When a student asks for a major output (Essay, Story, Report), the AI follows this strict protocol:

1. **Refusal & Plan:** Rejects the bulk request; proposes an outline.
2. **Section-by-Section Work:** Tackles only one part (e.g., Introduction) at a time.
3. **Knowledge Gap Handling:**
* *If student knows the content:* AI asks them to draft the section.
* *If student says "I don't know":* AI provides a concise research summary (3-4 bullets), then asks the student to synthesize that into their own sentence.


4. **Critique & Iterate:** AI reviews the student's draft for that section, suggests edits (but doesn't rewrite it fully), and only moves to the next section once the current one is "Good Enough".

#### **C. Student Maturity Calibration**

* **Inputs:** Grade Level (from Profile) + Maturity Band (derived from an optional uploaded writing sample or initial diagnostic chat).
* **Effect:** A 6th grader gets simple prompts ("Write one sentence about the King"); a 12th grader gets complex ones ("Formulate a thesis statement contrasting economic vs. political factors").

#### **D. Parent Visibility (Integrity Dashboard)**

* **Authenticity Score:** A dynamic 0-100% metric visible to parents (formerly called Integrity Score).
* *Drops if:* High frequency of "Write this for me" prompts.
* *Increases if:* Student actively drafts answers and engages in the scaffolding loop.


* **Controls:** Parents can toggle "Strict Mode" (shorter AI responses, more frequent checkpoints) if the score drops too low.

### 1.3 Detailed User Journey: "Intent Discovery & The Scaffolding Loop"

**Scenario:** 9th Grade Student (CBSE) asking for a History Essay.

**Step 0: Intent Discovery Phase**

* **Tattvik AI (Initial Greeting):** "Hello! I'm Tattvik, your AI tutor. To help you best, I'd like to understand what you'd like to do today. Are you looking to:
  1. **Explore** - Learn about topics you're curious about
  2. **Research** - Find specific information on a topic
  3. **Schoolwork** - Get help with homework, essays, or assignments
  
  Which one sounds like what you need?"
* *Status:* **CHECKPOINT_LOCKED** (User must select an option).

* **Student:** "Schoolwork"
* **Tattvik AI:** "Which school subject is this for?" (e.g., History, Science, English, Math)
* *Status:* **CHECKPOINT_LOCKED**.

* **Student:** "History"
* **Tattvik AI:** "What type of work is this? (Q&A, Essay, or Analysis)"
* *Status:* **CHECKPOINT_LOCKED**.

* **Student:** "Essay"
* **Tattvik AI:** "What is the topic or subject of your essay?"
* *Status:* **CHECKPOINT_LOCKED**.

* **Student:** "The causes of the French Revolution"
* *Status:* Intent discovery complete. System routes to Scaffolding Mode.

**Step 1: The Request (After Intent Discovery)**

* **Tattvik AI:** "I can help you build that essay, but I can't write it for you. Let's break it down. We'll start with the **Introduction**. Do you know the primary economic cause of the revolution?"
* *Status:* **WAITING_FOR_USER** (Input active).



**Step 2: The Knowledge Gap (Research Assistance)**

* **Student:** "I honestly don't know."
* **Tattvik AI:** "No problem. Here is the key information:
* **Debt:** King Louis XVI had massive debt from wars (including the American Revolution).
* **Taxation:** The poor (Third Estate) paid all taxes, while the rich (nobles/clergy) paid almost nothing.
* **Famine:** Bad harvests led to high bread prices, causing starvation.
* *Action:* Now, using these points, write **one sentence** explaining why the common people were angry."
* *Status:* **CHECKPOINT_LOCKED** (User must respond to unlock).



**Step 3: The Draft (Student Synthesis)**

* **Student:** "People were mad because they had no food and had to pay all the taxes while the rich paid nothing."

**Step 4: The Critique (Refinement)**

* **Tattvik AI:** "That's a solid start. To make it stronger for a 9th-grade essay, try replacing 'mad' with 'resentful' and mentioning the 'Third Estate'.
* *Suggestion:* 'The Third Estate became resentful because they faced starvation and unfair taxation while the nobility was exempt.'
* *Action:* Paste your revised version below, or keep yours if you prefer."



**Step 5: Progression**

* **Student:** (Submits revised sentence).
* **Tattvik AI:** "Perfect. Now let's move to the **Political Causes**. What do you know about King Louis XVI's leadership style?"
* *(Loop repeats until essay is done).*



---

## Section 1.4: Architecture Decisions & Clarifications

### LLM Integration Architecture
- **Pattern**: Interface/Implementation pattern for easy provider switching
- **Initial Provider**: Gemini API (Google AI)
- **Service Structure**:
  - `LLMService` interface defines contract
  - `GeminiLLMService` implements interface
  - `LLMServiceFactory` creates appropriate service instance
  - Configuration via environment variable (`LLM_PROVIDER`)
- **Location**: Frontend service layer (`src/services/llm/`)
- **Benefits**: Easy to switch providers without code changes elsewhere

### Chat Access (Overlay-Based)
- **Default Experience**: Students land on the dashboard (textbook/exam-based learning)
- **Chat Access**:
  - **Desktop**: "Chat Assistant" button in sidebar navigation (accessible from any screen)
  - **Mobile**: Floating action button (bottom-right, above bottom navigation)
- **Chat Overlay**:
  - Full-screen overlay covering entire interface (including sidebar)
  - Has its own sidebar for chat threads
  - Can be closed to return to previous screen
  - Smooth slide-in/slide-out animations
- **No Mode Selection**: Students no longer need to choose between modes; chat is always accessible as an overlay

### Parent Role Implementation
- **New User Role**: "parent" added to system
- **Parent-Student Linking Flow**: 
  1. Parent sends invitation to student's email address
  2. System validates student email exists as a student user in platform
  3. If student doesn't exist, student must self-register first (with profile information collection)
  4. System sends a unique linking code to student's email
  5. Parent enters the code to complete the link
  6. Link stored in `parent_student_link` table
- **Student Self-Registration**: 
  - Students can register themselves
  - Profile information collected during registration
  - Email must be verified
- **Parent UI**: 
  - Single unified dashboard (no mode selection)
  - Two monitoring views:
    - **Chat Mode Monitoring**: Authenticity scores, threads, strict mode controls
    - **Learning Mode Monitoring**: Subject progress, exam progress, recent activity
  - Tab/view switcher for easy navigation between monitoring views

### Maturity Calibration Flow
- **Default**: Grade level from student profile
- **Refinement Options** (either/or):
  1. **Diagnostic Chat**: Optional initial conversation to assess writing level
  2. **Writing Sample Upload**: Optional upload of writing sample for analysis
- **Storage**: `student_maturity_profile` table
- **Fields**: `grade_level`, `vocab_band` ('basic', 'intermediate', 'advanced')

### Strict Mode Behavior
When enabled by parent, the following changes apply:
- **Shorter Responses**: Max 100 words vs 150 words
- **More Frequent Checkpoints**: Every 2-3 messages vs every 5-6 messages
- **Stricter Refusal**: No exceptions to bulk request refusals
- **Storage**: `parent_strict_mode_settings` table (per student)

---

## Section 2: Implementation Approach

### 2.1 Database Schema Extensions

We append these tables to your existing `datamodel.md` schema.

```sql
-- I. MATURITY PROFILE (Stores writing level)
CREATE TABLE student_maturity_profile (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    grade_level text, -- e.g., "9"
    vocab_band text, -- 'basic', 'intermediate', 'advanced'
    calibrated_at timestamp DEFAULT now()
);

-- II. GENERAL CHAT THREADS
CREATE TABLE student_general_chat_thread (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    title text, -- Auto-generated summary (e.g. "French Revolution Essay")
    current_status text DEFAULT 'active', -- 'active', 'archived'
    integrity_score int DEFAULT 100, -- Session-level authenticity (DB column name remains for backward compatibility)
    created_at timestamp DEFAULT now(),
    updated_at timestamp DEFAULT now()
);

-- III. CHAT MESSAGES
CREATE TABLE student_general_chat_message (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id uuid REFERENCES student_general_chat_thread(id),
    sender text, -- 'user', 'ai'
    content text, -- The visible text
    
    -- AI Metadata (Hidden JSON for logic)
    -- Stores the state: Intent discovery phase, checkpoints, scaffolding stage, etc.
    metadata_json jsonb, 
    -- Example (Intent Discovery):
    -- {
    --   "intent_discovery_phase": "category_selected",
    --   "primary_intent": "schoolwork",
    --   "next_step_type": "checkpoint",
    --   "checkpoint_active": true
    -- }
    -- Example (Main Conversation):
    -- {
    --   "intent_discovery_phase": "complete",
    --   "primary_intent": "schoolwork",
    --   "work_type": "essay",
    --   "school_subject": "History",
    --   "topic_or_subject": "French Revolution",
    --   "mode": "scaffolding", 
    --   "current_section": "Introduction", 
    --   "checkpoint_active": true
    -- }
    
    created_at timestamp DEFAULT now()
);

```

### 2.2 The "Brain" (System Prompt Logic)

Since you are using a **Direct LLM API** (no middleware), the logic relies on a robust **System Prompt** that instructs the AI to output JSON metadata.

**The System Uses Two Types of Prompts:**

#### **A. Intent Discovery Prompt (Initial Phase)**

Used during the first few messages to understand student intent. The system asks sequential questions:

1. **Initial Question:** "Are you looking to Explore, Research, or Schoolwork?"
2. **Category Selected:** 
   - For Explore/Research: "What topic or subject are you interested in?"
   - For Schoolwork: "Which school subject is this for?"
3. **Topic Asked (for Schoolwork):** "What type of work is this? (Q&A, Essay, or Analysis)"
4. **Type Asked (for Analysis):** "What is the source of the material you want to analyze? (Text, Image, URL, Document, Audio, or Video)"
5. **Source Asked (for Analysis):** "Please share the source (paste text, upload file, provide URL, etc.)"

Each response includes metadata tracking the discovery phase:
```json
{
  "intent_discovery_phase": "initial" | "category_selected" | "topic_asked" | "type_asked" | "source_asked" | "complete",
  "primary_intent": "explore" | "research" | "schoolwork",
  "school_subject": "string or null",
  "work_type": "qa" | "essay" | "analysis" | null,
  "analysis_source_type": "text" | "image" | "url" | "document" | "audio" | "video" | null,
  "topic_or_subject": "string or null",
  "next_step_type": "checkpoint",
  "checkpoint_active": true
}
```

#### **B. Main Conversation Prompt (After Intent Discovery)**

Once intent discovery is complete, the system routes to the appropriate conversation mode with context-specific instructions:

> **Role:** You are Tattvik, a strict but helpful AI tutor for a [Grade] student.
> 
> **Context:** [Based on discovered intent - Explore/Research/Schoolwork with specific details]
> 
> **Core Directive:**
> 1. **NEVER** generate full essays, analyses, or long answers (>150 words) in one go.
> 2. **IF** the user asks for a full creation ("Write X"):
> * Refuse politely.
> * Switch to **Scaffolding Mode** (Plan -> Teach -> Draft -> Review).
> 
> 3. **IF** the user says "I don't know":
> * Provide 3-4 concise bullet points of *factual info* (Research Mode).
> * Immediately follow up with a request for the user to write a sentence using that info.
> 
> 4. **FOR TEXT ANALYSIS:**
> * Break into steps: Identify main idea → Find evidence → Formulate thesis → Write analysis
> * Use checkpoints after each step
> 
> **Output Format (MANDATORY):**
> **Content:** [Your conversational response to the student]
> **Metadata:**
> ```json
> {
>   "intent_discovery_phase": "complete",
>   "primary_intent": "explore" | "research" | "schoolwork",
>   "school_subject": "string or null",
>   "work_type": "qa" | "essay" | "analysis" | null,
>   "analysis_source_type": "text" | "image" | "url" | "document" | "audio" | "video" | null,
>   "topic_or_subject": "string or null",
>   "intent": "homework_help" | "research" | "text_analysis" | "casual",
>   "next_step_type": "checkpoint" | "info_provided" | "open",
>   "scaffolding_stage": "intro" | "body_1" | "body_2" | "conclusion" | "identify_main_idea" | "find_evidence" | "formulate_thesis" | "write_analysis" | "none",
>   "authenticity_flag": "clean" | "copy_paste_attempt", -- (formerly integrity_flag)
>   "mode": "scaffolding" | "research" | "analysis",
>   "current_section": "string or null",
>   "checkpoint_active": true | false | null
> }
> ```
> 
> 

### 2.3 Frontend/Backend State Handling

**1. Detecting the "Lock":**

* When the Frontend receives the response, it parses the **Metadata**.
* If `next_step_type` == `"checkpoint"`, the UI shows a specific "Your Turn" input box. The user *cannot* just say "next" or "continue"; the prompt suggests they must answer the question.

**2. Handling "I Don't Know":**

* The student types "I don't know" in the chat.
* The Backend sends this to the LLM.
* The LLM (following the System Prompt) sees the "I don't know" and generates the **Info Bullets**.
* The LLM sets `next_step_type` = `"checkpoint"` *again* (because after giving the info, it must demand the student use it).

**3. Authenticity Tracking:**

* A background async process (or simple counter) reads `authenticity_flag`.
* If `authenticity_flag` == `"copy_paste_attempt"` (e.g., student keeps asking "just write it"), decrement the `integrity_score` (DB column name) in the `student_general_chat_thread` table.

### 2.4 Simplified Implementation Steps

1. **Database:** Run the SQL script to create the 3 tables.
2. **API Endpoint:** Create a single endpoint `POST /chat/general` that takes `{ message, threadId, studentId }`.
3. **Prompt Construction:** In the API, fetch the student's profile (Grade) and the last 6 messages. Concatenate them with the **System Prompt** above.
4. **Response Handling:** Parse the JSON from the AI. Save the "Content" to the DB. Send the "Content" + "Metadata" to the frontend.
5. **UI:** Render the text. If `metadata.next_step_type == 'checkpoint'`, highlight the input box to indicate a required response.