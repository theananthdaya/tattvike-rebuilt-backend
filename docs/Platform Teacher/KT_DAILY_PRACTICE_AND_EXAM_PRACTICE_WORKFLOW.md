# Daily Practice and Exam Practice: AI Evaluation & Feedback System

## Overview

This document explains how **AI-powered evaluation and feedback** works in the Tattvik AI Tutor platform for both Daily Practice (topic-level) and Exam Practice (multi-topic tests).

**Key Focus**: AI automatically evaluates student answers and provides personalized feedback to guide learning.

---

## Quick Practice Flow Summary

### Daily Practice (Topic-Level)
1. **Start**: Student clicks "Practice" on a revised topic
2. **Answer**: Student answers 5-15 questions based on configuration
3. **Submit**: Student submits practice (untimed)
4. **AI Evaluation**: System evaluates all answers automatically
5. **Feedback**: Student receives detailed feedback with improvement suggestions
6. **Retry**: Student can attempt multiple times (minimum 2 required)

### Exam Practice (Multi-Topic)
1. **Start**: Student starts timed exam practice (all exam topics)
2. **Timed Test**: Student answers 15-25 questions within time limit (e.g., 180 minutes)
3. **Submit**: Student submits or timer auto-submits
4. **AI Evaluation**: System evaluates all answers automatically
5. **Feedback**: Student receives comprehensive feedback with topic-wise analysis
6. **Retry**: Student can attempt multiple times (minimum 2 required)

---

## AI Evaluation and Feedback System (Core Feature)

### Overview

The **AI Evaluation System** is the heart of the practice experience. It automatically evaluates student answers and provides personalized, actionable feedback to improve learning outcomes.

**AI Models Used**:
- **Primary**: GPT-4 Turbo or Claude 3 Opus
- **Purpose**: Evaluate text-based answers with human-like understanding
- **Fallback**: GPT-3.5 Turbo for redundancy

---

### How AI Evaluation Works

#### 1. MCQ (Multiple Choice Questions)

**Evaluation Process**:
```
Student selects option → System compares with correct option → Instant result
```

**Marking**:
- ✅ **Correct**: Full marks (e.g., 2/2)
- ❌ **Wrong**: 0 marks

**Feedback**:
- Correct: "Correct! Well done."
- Wrong: "Incorrect. The correct answer is [Option X]. [Explanation of why]"

**Example**:
```
Question: "What is the formula for area of a circle?" (2 marks)
Options: A) 2πr  B) πd  C) πr²  D) r²

Student Answer: C) πr²
Correct Answer: C) πr²
Result: ✅ Correct - 2/2 marks
Feedback: "Correct! πr² is the formula for the area of a circle."
```

---

#### 2. Text Answer Questions (AI-Powered Evaluation)

**Evaluation Process**:
```
Student writes answer
    ↓
System sends to AI API with:
  - Question text
  - Correct answer/rubric
  - Student's answer
  - Maximum marks
    ↓
AI analyzes content
    ↓
AI assigns:
  - Correctness level (Correct/Partial/Wrong)
  - Marks awarded (0 to max marks)
  - Detailed feedback
  - Improvement suggestions
    ↓
Results stored and displayed to student
```

**AI Evaluation Criteria** (How AI Decides Marks):

| Criteria | Weight | What AI Checks |
|----------|--------|----------------|
| **Content Accuracy** | 40% | Are facts correct? Is understanding demonstrated? |
| **Completeness** | 30% | Are all key points covered? Is depth sufficient? |
| **Clarity** | 20% | Is answer well-organized? Is language clear? |
| **Relevance** | 10% | Does answer address the question? |

**Marking Scale**:
- **90-100% marks**: Correct answer with all key points
- **60-89% marks**: Partially correct (missing some points or detail)
- **40-59% marks**: Partially correct (major gaps but some understanding shown)
- **0-39% marks**: Wrong answer (misconceptions or no relevant content)

---

### AI Feedback Structure

For every text answer, AI generates **three-part feedback**:

#### Part 1: Correctness Statement
Clear verdict on performance:
- ✅ "Correct! Excellent answer."
- ⚠️ "Partially Correct. You've covered some key points."
- ❌ "Incorrect. Your answer shows misunderstanding of the concept."

#### Part 2: Detailed Analysis

**Strengths** (What student did well):
```
✓ Correctly identified the main concept
✓ Provided a relevant example
✓ Used proper terminology
```

**Missing Points** (What was left out):
```
✗ You didn't mention [Key Point 1]
✗ The explanation of [Concept X] was incomplete
✗ No mention of [Important Detail Y]
```

**Errors** (If applicable):
```
⚠️ You confused [Concept A] with [Concept B]
⚠️ Your calculation has an error: [Specific mistake]
```

#### Part 3: Actionable Improvement Suggestions
```
To improve your answer:
• Include more detail on [Topic Y]
• Provide specific examples to support your points
• Show step-by-step calculations for mathematical problems
• Use diagrams to illustrate spatial concepts

Suggested Topics to Revise:
🔗 [Topic Name 1] - Click to revise
🔗 [Topic Name 2] - Click to revise
```

---

### Real AI Feedback Examples

#### Example 1: Excellent Answer (10/10 marks)

**Question**: *"Explain photosynthesis in plants, including inputs, outputs, and where it occurs."*

**Student Answer**: *"Photosynthesis converts light energy into chemical energy in chloroplasts (thylakoids and stroma). Inputs: CO₂, H₂O, light energy. Outputs: glucose (C₆H₁₂O₆) and O₂. Light reactions split water and release O₂. Calvin cycle uses CO₂ to produce glucose."*

**AI Feedback**:
```
✅ Excellent answer! 10/10 marks

Strengths:
✓ All inputs/outputs identified correctly
✓ Specific location details (chloroplasts, thylakoids, stroma)
✓ Distinguished light reactions and Calvin cycle
✓ Clear, organized explanation

Model answer demonstrating deep understanding!
```

---

#### Example 2: Partial Answer (4/10 marks)

**Student Answer**: *"Plants use sunlight to make food. They take in CO₂ and release O₂. This happens in the leaves."*

**AI Feedback**:
```
⚠️ Partially Correct - 4/10 marks

Strengths:
✓ Identified CO₂ input and O₂ output
✓ Mentioned sunlight's role

Missing Points:
✗ No mention of water (H₂O) as input
✗ Didn't specify glucose as output
✗ Said "leaves" instead of chloroplasts
✗ No mention of light reactions and Calvin cycle

To improve: Be more specific about chemicals (H₂O, C₆H₁₂O₆), name the 
organelle (chloroplast), describe the two stages.

Suggested Topics to Revise:
🔗 Photosynthesis Process - Detailed Steps
🔗 Chloroplast Structure and Function
```

---

#### Example 3: Wrong Answer (1/10 marks)

**Student Answer**: *"Photosynthesis is when plants breathe. They take in oxygen and give out carbon dioxide at night."*

**AI Feedback**:
```
❌ Incorrect - 1/10 marks

You've confused photosynthesis with respiration (different process).

Key Errors:
⚠️ Photosynthesis is NOT breathing - it's making food using light
⚠️ Plants take in CO₂ (not O₂) during photosynthesis
⚠️ Plants release O₂ (not CO₂) during photosynthesis
⚠️ Photosynthesis happens during DAY, not night

Correct: Photosynthesis uses light to convert CO₂ + H₂O → Glucose + O₂
in chloroplasts during daylight.

STRONGLY RECOMMENDED: Revise this topic thoroughly.

Suggested Topics:
🔗 Photosynthesis vs Respiration - Key Differences
🔗 Photosynthesis Process - Complete Guide
```

---

#### Example 4: Mathematics Derivation (2/15 marks)

**Question**: *"Derive the quadratic formula from ax² + bx + c = 0 using completing the square."*

**Student Answer**: *"The quadratic formula is x = (-b ± √(b²-4ac)) / 2a"*

**AI Feedback**:
```
❌ Wrong (for derivation) - 2/15 marks

You wrote the correct formula but didn't DERIVE it. Simply stating 
the final answer without showing steps earns minimal marks.

Expected: Show all algebraic steps from ax² + bx + c = 0 to the formula.

Required steps:
1. Divide by a: x² + (b/a)x + c/a = 0
2. Move constant: x² + (b/a)x = -c/a
3. Complete square: Add (b/2a)²
4. Simplify and solve...
[6 more steps]

IMPORTANT: "Derive", "prove", "show" mean show working, not just answer.

Suggested Topics:
🔗 Completing the Square Method
🔗 Quadratic Formula Derivation Step-by-Step
```

---

### AI Evaluation Edge Cases

| Case | Result | Feedback |
|------|--------|----------|
| **Unanswered** | ❌ 0 marks | *"Question not attempted."* |
| **Very Short** (< 10 words) | ❌ Low/0 marks | *"Too brief. Provide detailed explanation..."* |
| **Generic/Copy-Paste** | ⚠️ Detected | *"Seems generic. Explain in your own words..."* |
| **Wrong Format** | ⚠️ Low marks | *"Requires numerical answer with calculations..."* |

---

### Teacher Review & Override System

While AI handles most evaluation automatically, teachers can review and adjust when needed.

#### Teacher Review Interface

Teachers can:
1. **View AI Evaluation**: See all student answers with AI marks and feedback
2. **Override Marks**: Change marks if they disagree with AI assessment
3. **Add Personal Feedback**: Supplement AI feedback with personal notes
4. **Flag Questions**: Report problematic questions for Platform Teacher review

**Example Teacher Override**:
```
Question 5 (10 marks)
Student: Priya Sharma

AI Evaluation: 7/10 (Partially Correct)
AI Feedback: "Good explanation but missing detail on..."

Teacher Review: ✏️ Adjusted to 8/10
Teacher Comment: "Priya, I appreciated your creative real-world example 
with the bicycle. While your technical explanation could be more detailed, 
your application thinking is excellent. Next time, combine both aspects 
for full marks. Great progress!"

Final Marks: 8/10
```

#### When Student Sees Results:
```
Question 5 | 10 marks | 8/10 marks ⚠️

AI Evaluation: 7/10
"Good explanation but missing detail on friction coefficient..."

✏️ Teacher Review: Adjusted to 8/10
"Priya, I appreciated your creative real-world example with the bicycle..."

```

#### Feedback Loop for AI Improvement

```
Teacher overrides AI marks
    ↓
Platform Teacher reviews change
    ↓
If valid → Approved and added to AI training data
    ↓
AI model learns from correction
    ↓
Future evaluations more accurate
```

**Benefits**:
- AI continuously improves from expert teacher feedback
- Reduces need for manual review over time
- Ensures fair and consistent evaluation

---

### Best Practices for AI Feedback

**For Students**:
1. Read feedback carefully - understand WHY marks were lost
2. Review strengths to reinforce good habits
3. Focus on missing points - identify knowledge gaps
4. Follow revision links before next attempt
5. Apply feedback in next practice
6. Ask teacher if AI feedback is unclear

**For Platform Teachers**:
1. Write clear correct answers with all key points
2. Add expected keywords for AI to identify
3. Set realistic mark categories matching question complexity
4. Spot-check AI feedback quality regularly
5. Refine questions that get poor AI evaluation

**For School Teachers**:
1. Spot-check 5-10% of AI evaluations randomly
2. Override only when necessary with clear justification
3. Report questions where AI consistently misevaluates
4. Add contextual feedback (effort, improvement)
5. Supplement AI with motivational feedback

---

### Common AI Feedback Patterns

| Pattern | Meaning | Example |
|---------|---------|---------|
| **"You're on the right track but..."** | Basic understanding, needs detail/examples | *"You've identified the concept but didn't explain HOW it works."* |
| **"Missing key point:"** | Incomplete answer, specific info left out | *"You didn't mention the role of enzymes."* |
| **"Consider revising..."** | Review specific topic before continuing | *"Consider revising Newton's Laws."* |
| **"Show your working"** | Must show step-by-step process for calculations | *"Show how you arrived at this answer."* |
| **"Use more specific terminology"** | Vague language instead of precise terms | *"Instead of 'the thing inside cells,' use 'organelle'."* |

---

## Page Navigation & API Endpoints

### Daily Practice Navigation Flow

#### Student Journey (Pages)

```
/dashboard (Student Home)
    ↓ Click Subject
/subjects/{subjectId}
    ↓ Click Topic
/topics/{topicId}
    ↓ Click "Practice" button
/topics/{topicId}/practice
    ↓ Start Practice
Practice Quiz Interface (Same page)
    ↓ Submit Practice
/topics/{topicId}/practice/results/{practiceId}
```

#### Backend API Endpoints Called

**1. Load Practice Configuration**
```
GET /api/topics/{topicId}/practice-configuration
Response: {
  totalQuestions: 10,
  totalMarks: 50,
  questionDistribution: { 2: 5, 5: 3, 10: 2 }
}
```

**2. Generate Practice Questions**
```
POST /api/topics/{topicId}/practice/generate
Body: {
  previousQuestionIds?: [],
  categoryFilter?: ["conceptual", "application"]
}
Response: [
  { id, text, type, markCategory, options?, correctAnswer?, ... }
]
```

**3. Submit Practice Attempt**
```
POST /api/topics/{topicId}/practice/submit
Body: {
  userId: "uuid",
  attempt: 2,
  answers: [
    { questionId, textAnswer?, optionAnswer?, ... }
  ]
}
Response: { practiceId: "uuid" }
```

**4. Evaluate Answers (AI)**
```
POST /api/evaluate-answers
Body: {
  answers: [
    { questionId, question, studentAnswer, correctAnswer, maxMarks }
  ]
}
Response: {
  evaluations: [
    { 
      questionId, 
      isCorrect, 
      marksAwarded, 
      feedback, 
      suggestedTopics 
    }
  ]
}
```

**5. Get Practice Results**
```
GET /api/practice/{practiceId}/results
Response: {
  score: 42,
  totalMarks: 50,
  percentage: 84,
  status: "pass",
  answers: [...]
}
```

---

### Exam Practice Navigation Flow

#### Student Journey (Pages)

```
/dashboard
    ↓ Click "Exams" tab
/exams
    ↓ Click Subject Exam
/exams/{examId}
    ↓ View exam details & topics
/exams/{examId} (Shows revision status)
    ↓ Click "Start Practice" (if all revised)
/exam-practice/{examId}
    ↓ Confirm start
Timed Exam Interface (Same page with timer)
    ↓ Submit or timeout
/exam-practice/{examId}/results/{practiceId}
    ↓ View all attempts
/exam-practice/{examId}/attempts
```

#### Backend API Endpoints Called

**1. Get Exam Details**
```
GET /api/exams/{examId}
Response: {
  examName: "Mathematics Term 1",
  date: "2026-03-25",
  topics: [
    { id, name, revisionStatus }
  ]
}
```

**2. Check Exam Practice Configuration**
```
GET /api/exams/{examId}/practice-configuration
Response: {
  totalQuestions: 20,
  totalMarks: 100,
  timeLimit: 180, // minutes
  questionDistribution: { 2: 5, 5: 7, 10: 5, 15: 1 }
}
```

**3. Get Exam Topics (for question generation)**
```
GET /api/exams/{examId}/topics
Response: [
  { topicId, topicName, subjectId }
]
```

**4. Generate Exam Practice Questions**
```
POST /api/exams/{examId}/practice/generate
Response: [
  { id, text, type, markCategory, topicId, topicName, ... }
]
```

**5. Submit Exam Practice**
```
POST /api/exams/{examId}/practice/submit
Body: {
  userId: "uuid",
  attempt: 1,
  timeTaken: 145, // minutes
  answers: [...]
}
Response: { practiceId: "uuid" }
```

**6. Evaluate Exam Answers (AI - batch)**
```
POST /api/evaluate-answers
Body: {
  answers: [
    { questionId, question, studentAnswer, correctAnswer, maxMarks }
  ]
}
Response: {
  evaluations: { 
    [questionId]: { 
      isCorrect, 
      marksAwarded, 
      feedback 
    }
  }
}
```

**7. Get Exam Practice Results with Analysis**
```
GET /api/exam-practice/{practiceId}/results
Response: {
  score: 82,
  totalMarks: 100,
  percentage: 82,
  status: "pass",
  timeTaken: 145,
  answers: [...],
  topicWiseAnalysis: [
    { topicName: "Algebra", score: 25, total: 30 }
  ],
  categoryBreakdown: {
    "2mark": { score: 9, total: 10 },
    "5mark": { score: 30, total: 35 }
  }
}
```

**8. Get All Attempts for Exam**
```
GET /api/exams/{examId}/practice/attempts?userId={userId}
Response: [
  { 
    practiceId, 
    attempt, 
    score, 
    totalMarks, 
    percentage, 
    timeTaken, 
    date 
  }
]
```

---

### Key Frontend Components & Routes

#### Daily Practice
- **Route**: `/topics/:topicId/practice`
- **Component**: `src/components/topic/TopicPractice.tsx`
- **Quiz Component**: `src/components/assessment/TopicPracticeQuiz.tsx`
- **Results Component**: Embedded in quiz component

#### Exam Practice
- **Route**: `/exam-practice/:examId`
- **Component**: `src/pages/ExamPracticePage.tsx`
- **Quiz Component**: `src/components/exam/ExamPracticeQuiz.tsx`
- **Results Component**: `src/components/exam/ExamPracticeResults.tsx`
- **Attempts Route**: `/exam-practice/:examId/attempts`
- **Attempts Component**: `src/pages/ExamPracticeAttemptsPage.tsx`

---

### Timer Implementation (Exam Practice)

**Frontend Timer**:
```typescript
// Timer starts on exam start
const [timeRemaining, setTimeRemaining] = useState(configTimeLimit * 60); // seconds

useEffect(() => {
  const timer = setInterval(() => {
    setTimeRemaining(prev => {
      if (prev <= 0) {
        handleAutoSubmit(); // Auto-submit when time expires
        return 0;
      }
      return prev - 1;
    });
  }, 1000);
  return () => clearInterval(timer);
}, []);
```

**Auto-Submit Behavior**:
- When `timeRemaining` reaches 0
- Automatically triggers submit
- All unanswered questions marked as wrong
- Student cannot prevent auto-submit

---

## Practice Configuration & Setup

### For Platform Teachers

**Daily Practice Configuration** (Subject-level):
- Set questions per mark category (1, 2, 5, 10, 15 marks)
- Set total marks (e.g., 50 marks)
- Time limit: NULL (untimed)
- Assigned to `board_grade_subject` - all topics inherit

**Exam Practice Configuration**:
- Set questions per mark category (2, 5, 10, 15 marks typically)
- Set total marks (e.g., 100 marks)
- **Time limit: REQUIRED** (e.g., 180 minutes)
- School Teacher assigns to specific exams

**Key Tables**:
- `practice_configuration`: Stores configuration settings
- `board_grade_subject.practice_configuration_id`: Links config to subject

---

## Data Flow Summary

### Daily Practice Flow
```
Student → Practice Page → Generate Questions → Answer → Submit
→ AI Evaluation → Store (student_topic_practice + answers)
→ Display Results with Feedback → Retry Option
```

### Exam Practice Flow
```
Student → Start Timed Exam → Timer Starts → Answer Questions
→ Submit/Timeout → AI Evaluation → Store (student_exam_practice + answers)
→ Display Results + Topic Analysis → Retry Option
```

**Key Tables**:
- `student_topic_practice` / `student_exam_practice`: Attempt records
- `student_topic_practice_answer` / `student_exam_practice_answer`: Individual answers + AI feedback

---

## Key Services (Technical Reference)

**Quiz Service** (`src/services/quizService.ts`):
- `generateTopicPracticeQuestions()` - Creates practice question set
- `recordTopicPractice()` - Saves practice attempt
- `recordTopicPracticeAnswers()` - Saves answers with AI feedback

**Exam Practice Service** (`src/services/examPracticeService.ts`):
- `generateExamPracticeQuestions()` - Creates exam question set
- `gradeExamPractice()` - Evaluates exam with AI
- `recordExamPractice()` - Saves exam attempt
- `getExamPracticeResult()` - Retrieves results with topic analysis

**AI Evaluation Service** (Edge Function):
- Endpoint: `POST /api/evaluate-answer`
- Uses GPT-4 for text answer evaluation
- Returns structured feedback

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "AI gave wrong marks" | Teacher can review and override + feedback improves AI |
| "Feedback doesn't make sense" | Report to teacher → Platform Teacher reviews → Updated |
| "Practice button disabled" | Complete topic revision first or contact teacher |
| "No questions generated" | Platform Teacher needs to add questions to bank |

---

## Document Information

**Created**: March 16, 2026  
**Last Updated**: March 16, 2026  
**Primary Focus**: AI Evaluation and Feedback System  
**Target Audience**: Platform Teachers, School Teachers, Students, Developers

**Related Documentation**:
- [Data Model Overview](../datamodel.md)
- [KT Preloaded Content Edit Page](KT_PRELOADED_CONTENT_EDIT_PAGE.md)
- [Student Dashboard](../School%20Student/)

---

**End of Documentation**

