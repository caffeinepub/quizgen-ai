# QuizGen AI

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Image upload: users can upload one or more images (JPEG, PNG, GIF, WebP)
- Video upload: users can upload video files (MP4, WebM)
- AI-powered quiz generation: analyze uploaded media and produce multiple-choice quizzes based on the visual content
- Quiz display: show generated quiz questions one at a time with 4 answer choices each
- Score tracking: track correct/incorrect answers and show a final results screen
- Quiz history: list of previously generated quizzes the user can revisit

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select blob-storage component for image/video file storage and HTTP URLs
2. Select http-outcalls component for calling an external AI/vision API to analyze media and generate quiz questions
3. Generate backend with:
   - uploadMedia: store uploaded image/video blob, return asset ID and URL
   - generateQuiz: given a list of asset IDs, call an AI vision API, return array of QuizQuestion {question, choices[4], answerIndex}
   - saveQuiz: persist a completed quiz (title, questions, score) associated with the session
   - listQuizzes: return saved quizzes for the current user
   - getQuiz: fetch a single saved quiz by ID
4. Build frontend:
   - Upload page: drag-and-drop or file picker for images/videos, preview thumbnails, "Generate Quiz" button
   - Loading state: spinner while AI processes media
   - Quiz page: one question at a time, 4 choices, progress bar, next button
   - Results page: score summary, correct answers revealed, option to retake or generate new quiz
   - History sidebar/page: list of past quizzes with score badges

## UX Notes
- Clean, modern design with a dark-gradient or deep-blue palette suggesting intelligence/AI
- Upload area should be prominent with clear drag-and-drop affordance
- Quiz card should feel focused and minimal — one question at a time to reduce overwhelm
- Progress bar and question counter ("Question 3 of 10") help users stay oriented
- Results screen celebrates completion with score percentage and color-coded (green/red) answer review
