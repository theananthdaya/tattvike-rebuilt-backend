# KT Preloaded Content Edit Page Documentation

## Overview

The **Preloaded Content Edit Page** is where platform teachers review, edit, and manage AI-generated educational content for individual concepts. Teachers can:
- Edit explanations, examples, and assessment questions
- Work in multiple languages
- Regenerate content using AI
- Approve finalized content for student use

**Component Name**: ConceptAIContentPage

---

## How to Access This Page

### Getting There

1. **Start from Subject Details Page**
   - View your assigned subject and its concepts
   - Click on any concept you want to edit
   - System opens the Preloaded Content Edit Page for that concept

2. **Going Back**
   - Click the **Back Arrow** button (top-left corner)
   - Returns to the subject details page

---

## Page Layout & Features

### 1. Header Section (Top of Page)

**What You'll See**:
- **Back Button** (←): Return to subject page
- **Concept Title**: Name of the concept you're editing (e.g., "Photosynthesis")
- **Language Selector** (Globe icon 🌐): Choose which language to view/edit
  - Available: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Bengali, Urdu
- **Status Badge**: Shows if content is "Draft" or "Approved"
- **Approve Content Button** (Green): Save and approve all changes

### 2. Validation Errors Section

**Purpose**: Displays validation errors preventing content approval

**Validation Requirements(Red Banner)

**When It Appears**: Only shown when content doesn't meet minimum requirements

**Requirements to Approve**:
- At least 1 explanation
- At least 2 examples
- At least 3 assessment questions

**What You'll See**:
- Red banner with ⚠️ ico(Summary Cards)

**Quick Stats at a Glance**:

**Three colored boxes showing**:
- **Explanations** (Blue if OK, Red if missing)
  - Shows current count
  - Minimum needed: 1
  
- **Examples** (Purple if OK, Red if missing)
  - Shows current count
  - Minimum needed: 2
  
- **Assessment Questions** (Orange if OK, Red if missing)
  - Shows current count
  - Minimum needed: 3

### 4. Explanations Section

**Purpose**: Manage concept explanations
 (💡 Lightbulb Icon)

**What You Can Do**:

**For Each Explanation**:
- View the explanation text and any images
- See which number it is (Explanation 1, 2, 3, etc.)

**Available Actions**:
1. **✏️ Edit Button**:
   - Click to open editor
   - Change the text manually
   - Changes save to your draft (not live yet)

2. **🔄 Regenerate Button**:
   - Let AI create a new version
   - Choose tone, difficulty level, and length
   - Replaces current content

3. **🗑️ Delete Button**:
   - Remove this explanation
   - ⚠️ Can't delete if only 1 left (minimum required)

**Adding New Explanations**:
- Click **"+ Add Explanation"** button
- Choose: Type it yourself OR Generate with AI
- Draft saved (approve later to make it live)
**Purpose**: Manage concept examples

**Features**:
- **Add Example Button**: Add new examples
- **Regenerate All Button**: Regenerate all examples at once
- Each example item shows:
  - Example number (e.g., "Example 1")
  - Example text with markdown rendering
  - Associated images (if any)
  - Action buttons: Edit, Regenerate, Delete

**Actions**: Same as Explanations section

**Constraints**:
- Minimum 2 examples required
- Cannot delete if only (✨ Sparkles Icon)

**What You Can Do**:

**For Each Example**:
- View example text and images
- See example number (Example 1, 2, 3, etc.)

**Available Actions**:
- **✏️ Edit**: Change the text
- **🔄 Regenerate**: Get AI to create a new version
- **🗑️ Delete**: Remove this example (⚠️ minimum 2 required)

**Extra Options**:
- **"+ Add Example"**: Create new example manually or with AI
- **"Regenerate All"**: Let AI recreate ALL examples at once

**Important**: You must keep at least 2 examples
**Constraints**:
- Minimum 3 questions required
- Cannot delete if only 3 questions exist

**Data Structure**:
```typescript
interface UIConceptAIAssessmentQuestion {
  id: string; (❓ Question Icon)

**What You Can Do**:

**For Each Question**:
- View question text and images
- See question number (Question 1, 2, 3, etc.)
- View the explanation and expected answer keywords

**Available Actions**:
- **✏️ Edit**: Change question text and explanation
- **🔄 Regenerate**: Get AI to create a new version
- **🗑️ Delete**: Remove this question (⚠️ minimum 3 required)

**Extra Options**:
- **"+ Add Question"**: Create new question manually or with AI
- **"Regenerate All"**: Let AI recreate ALL questions at once

**IPop-up Windows (Dialogs)

### 1. AI Regeneration Settings Window

**When It Opens**:
- When you click "Regenerate" on any item
- When you click "Regenerate All"

**What You Can Choose**:
- **Tone**: Formal, Conversational, Engaging, or Simple
- **Grade Level**: Elementary, Middle School, High School, or College
- **Length**: Brief, Moderate, Detailed, or Comprehensive
- **Special Instructions**: Add any custom requirements

**Buttons**:
- **Cancel**: Close without regenerating
- **Regenerate**: Create new content with your settings

### 2. Edit/Create Content Window

**When It Opens**:
- When you click "Edit" on any item
- When you click "Add" to create new content

**What You Can Fill In**:
- **Text Box** (required): The main content text
- **Explanation Box** (for questions only): Answer and keywords
- **Images**: Coming in future update

**Buttons**:
- **Cancel**: Close without saving
- **Save**: Keep your changes (saved to draft)
- **Generate with AI**: (New items only) Let AI create content for you
```
GET /preload/subtopic/{conceptId}/examples?language={language}
```
**Purpose**: Fetch all examples for a concept in a specific language

###Technical Details: Backend Connections

### What Happens Behind the Scenes

When you open the page, the system automatically loads content from the backend server.

### 1. Loading Content (When Page Opens)

The system fetches three types of content for your selected language:

**Getting Explanations**:
- Server endpoint: `/preload/subtopic/{conceptId}/explanations?language={language}`
- Retrieves all explanations for the concept

**Getting Examples**:
- Server endpoint: `/preload/subtopic/{conceptId}/examples?language={language}`
- Retrieves all examples for the concept

**GettiSaving Edits (When You Click Save)

**Editing Existing Content**:
- System sends your changes to the server
- Updates the specific item you edited
- Server confirms the update

**Special Note**: The first explanation and first example work slightly differently from additional ones in the backend system, but this is handled automatically for you.

**Editing Questions**:
- System includes the question text
- Includes answer keywords and difficulty level
- Updates stored on serverle
Body: {
  language: string,
  content: string
}
```
**Purpose**: Add a new example to the concept
**Service Function**: `addExample()`

#### Add Assessment Question
```
PATCH /preload/subtopic/{subtopicId}/add-assessment
Body: {
  language: string,
  question: string,
  expected_keywords: string[],
  difficulty: 'basic' | 'medium' | 'advanced'
}
```
**Purpose**: Add a new assessment question to the concept
**Service Function**: `addAssessment()`

### 4. AI Regeneration - POST Requests

#### Regenerate All Explanations
```
POST /api/concepts/{conceptId}/regenerate-explanations
Body: AIRegenerationOptions
```
**Service ing New Content (When You Create New Items)

**Adding Explanations**:
- Server endpoint: `/preload/subtopic/{subtopicId}/add-explanation`
- Saves your new explanation to the database
- Gives it a unique ID

**Adding Examples**:
- Server endpoint: `/preload/subtopic/{subtopicId}/add-example`
- Saves your new example to the database

**Adding Questions**:
- Server endpoint: `/preload/subtopic/{subtopicId}/add-assessment`
- Saves question text and answer keywords
- Stores difficulty level (basic, medium, or advanced)tAssessmentItem()`

### 5. Approval - POST Request

#### Approve Content
```
POST /api/concepts/{conceptId}/approve-content
Body: UIConceptAIContent
```
**Purpose**: Validate and approve all content for student use
**Service Function**: `approveConceptAIContent()`

---

## Service Layer

**File**: `src/services/subjectContentManagementService.ts`

### Key Service Functions

1. **getConceptAIContent(conceptId, language)**:
   - Fetches all content types in parallel
   - Returns `UIConceptAIContent` object
(When You Click Regenerate)

**For Single Items**:
- Sends your AI settings to the server
- AI creates new version based on your preferences
- Returns the new content

**For "Regenerate All"**:
- Creates all items of that type at once
- Uses your chosen settings for all items

**Available For**:
- Individual explanations or all explanations
- Individual examples or all examples  
- Individual questions or all questions

### 5. Final Approval (When You Click "Approve Content")

**What Happens**:
- System checks if all requirements are met
- Saves ALL your changes to the database
- Marks content as "Approved"
- Makes content available for students

**Validation Checks**:
- At least 1 explanation exists
- At least 2 examples exist
- At least 3 questions exist
- All items have text content
```
1. User clicks Edit button on an item
   ↓
2. Open AIContentItemEditDialog with item data
   ↓
3. User edits text/explanation
   ↓
4. User clicks Save
   ↓
5. Determine item type and index
   ↓
6. If index 0 (initial): Call updateInitialContent()
   ↓
7. If index > 0 (additional): Call updateExplanationItem/updateExampleItem/updateQuestionItem()
   ↓
8. Update local state
   ↓
9. Refetch content to sync with backend
   ↓
10. Show success toast
```

### 3. Add Flow (New Content)

```
1. Understanding the System
4. If valid: Call approveConceptAIContent()
   ↓
5. Update status to "Approved"
   ↓
6. Invalidate query cache
   ↓
7. Show success toast
```

---

## State Management

### Local State Variables

1. **localAIContent**: 
   - Type: `UIConceptAIContent | null`
   - Purpose: All edits happen here before approval
   - Structure:
     ```typescript
     {
       explanations: { [language: string]: UIConceptAIExplanation[] },
       examples: { [language: string]: UIConceptAIExample[] },
       assessmentQuestions: { [language: string]: UIConceptAIAssessmentQuestion[] },
       images: { [language: string]: string[] },
       supportedLanguages: string[],
       status: 'Draft' | 'Approved'
     }
     ```

2. **selectedLanguage**: 
   - Type: `string`
   - Default: `'en'`
   - Purpose: Current viewing/editing language

3. **regeneratingItemId**: 
   - Type: `string | null`
   - Purpose: Track which item is being regenerated

4. **regeneratingType**: 
   - Type: `'explanation' | 'example' | 'assessment' | null`
   - Purpose: Track content type being regenerated
How Things Work Step-by-Step

### When You First Open the Page

1. System loads the concept information
2. Fetches all explanations, examples, and questions for your selected language
3. Displays everything on the page
4. Shows validation status (red/green indicators)

### When You Edit Content

1. Click Edit button on any item
2. Edit window opens with current content
3. Make your changes
4. Click Save
5. Changes saved to your draft
6. See green success message
7. Page refreshes to show your edits

### When You Add New Content

1. Click "Add" button (Explanation, Example, or Question)
2. Create window opens
3. Choose to type manually OR use AI
4. If using AI: Pick your settings, system generates content
5. Click Save
6. New item added to your draft
7. See green success message

### When You Regenerate with AI

1. Click Regenerate on any item (or Regenerate All)
2. AI settings window opens
3. Choose tone, grade level, length
4. Click Regenerate
5. AI creates new version
6. New content replaces old
7. See success message
8. Review the new content

### When You Approve Content

1. Make all your edits and additions
2. Check that requirements are met (green indicators)
3. Click "Approve Content" button
4. System validates everything
5. If problems: Red banner shows what's missing
6. If all good: Saves to database, marks as "Approved"
7. Content now available for students
8. See success message
2. **Deletion Rules**:
   - Cannot delete last explanation
   - Cannot delete if only 2 examples exist
   - Cannot delete if only 3 questions exist

3. **Field Validation**:
   - All text fields must have content (non-empty after trim)
   - Assessment questions must have explanations with keywords

**Validation Function**:
```typescript
export function validateAIContentForApproval(
  content: UIConceptAIContent, 
  language: string
): AIContentValidationResult {
  const errors: string[] = [];
  
  const langExplanations = content.explanations[language] || [];
  const langExamples = content.examples[language] || [];
  const langQuestions = content.assessmentQuestions[language] || [];
  
  if (langExplanations.length < 1) {
    errors.push(`At least 1 explanation is required (${language})`);
  }
  
  if (langExamples.length < 2) {
    errors.push(`At least 2 examples are required (${language})`);
  }
  
  if (langQuestions.length < 3) {
    errors.push(`At least 3 assessment questions are required (${language})`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
```

---Important: Draft vs. Approved

### How Saving Works

**Your Work is Saved in Stages**:
1. **Draft Stage** (While Editing):
   - All your edits are saved as "Draft"
   - Students DON'T see your changes yet
   - You can change anything freely
   - Status badge shows "Draft"

2. **Approved Stage** (After Clicking Approve):
   - All validation checks pass
   - Content saved permanently to database
   - Students CAN now see the content
   - Status badge shows "Approved"

**Remember**: Until you click "Approve Content", nothing goes live!
   ```

rrors**:
- "Cannot delete. At least 1 explanation is required."
- "Failed to approve content"
- "Failed to regenerate content"
- "Failed to save item"

---

## Future Enhancements

### Planned Features

1. **Image Upload**:
   - Currently displays: "Image upload functionality will be available in a future update."
   - Placeholder in edit dialog

2. **Difficulty Levels**:
   - Assessment questions support difficulty field
   - Not yet exposed in UI (defaults to 'basic')

3. **Batch Operations**:
   - Bulk delete
   - Bulk regenerate with different settings

4. **Version History**:
   - Track changes over time
   - Revert to previous versions

5. **Collaboration Features**:
   - Multiple teachers working simultaneously
   - Comment/feedback system

---

## Testing Considerations

###Rules for Approval

### What You Must Have (Minimum Requirements)

**For Each Language**:
- ✅ At least 1 explanation
- ✅ At least 2 examples
- ✅ At least 3 assessment questions

### Deletion Limits

**You Cannot Delete**:
- The last remaining explanation (must keep 1)
- Examples if only 2 remain (must keep 2)
- Questions if only 3 remain (must keep 3)

### Content Requirements

**All Items Must**:
- Have text content (can't be empty)
- Have proper formatting
- For questions: Include answer keywords
### Performance Considerations

1. **Parallel Fetching**: Initial content fetch uses `Promise.all()` for explanations, examples, questions

2. **Query Caching**: React Query caches content per language

3. **Debouncing**: Consider for regeneration to prevent rapid-fire API calls

4. **Image Lazy Loading**: Use for large image collections

---

## Related Documentation

- [KT Textbook Upload and Processing Flow](./KT_TEXTBOOK_UPLOAD_AND_PROCESSING_FLOW.md)
- [Data Model Documentation](../datamodel.md)
- [Subject Content Management API](../../backend/api/)
- [Chat Message Models Explanation](../CHAT_MESSAGE_MODELS_EXPLANATION.md)
Quick Tips

### Best Practices

1. **Start with AI Generation**:
   - Let AI create initial content
   - Edit to match your teaching style
   - Faster than typing from scratch

2. **Edit in Your Primary Language First**:
   - Get content right in one language
   - Then switch to other languages
   - AI can help translate concepts

3. **Use "Regenerate All" Carefully**:
   - This replaces ALL items of that type
   - Better to regenerate individual items if you like some content

4. **Save Often Using Approve**:
   - Click "Approve Content" when satisfied
   - This is your checkpoint
   - Can always edit approved content later

5. **Check All Languages**:
   - Don't forget to approve each language
   - Students see content based on their language preference
   - Each language needs minimum requirements

### Common Mistakes to Avoid

❌ **Don't** delete items without adding new ones first  
❌ **Don't** forget to click "Approve Content" before leaving  
❌ **Don't** regenerate all if you only want to change one item  
❌ **Don't** assume edits in one language appear in others  
❌ **Don't** click approve until you've reviewed all contentNeed Help?

### Common Questions

**Q: Why can't I delete an item?**  
A: You must maintain minimum requirements (1 explanation, 2 examples, 3 questions)

**Q: Where did my edits go?**  
A: Did you click "Approve Content"? Changes are in draft mode until approved.

**Q: Can students see my draft changes?**  
A: No! Students only see approved content. Draft changes are invisible to them.

**Q: How do I add content in multiple languages?**  
A: Switch languages using the globe icon, then add/edit content for each language separately.

**Q: What happens if I click "Regenerate All"?**  
A: All items of that type are replaced with new AI-generated content. Review carefully before approving!

---

## Related Documentation

- [KT Textbook Upload and Processing Flow](./KT_TEXTBOOK_UPLOAD_AND_PROCESSING_FLOW.md)
- [Platform Teacher Documentation](../Platform%20Teacher/)
- [Data Model Overview](../datamodel.md)

---

## Document Information

**Created**: March 16, 2026  
**Last Updated**: March 16, 2026  
**Page Component**: ConceptAIContentPage  
**User Role**: Platform Teacher

---

For technical support or to report issues, contact the development team