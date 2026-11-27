# 🎓 EduMate AI – An Intelligent Personal Learning Tutor

> **"A tutor for every learner."**  
> An AI-powered learning platform featuring an interactive 3D animated virtual teacher that monitors facial comprehension, speaks naturally in English & Tamil, proactively detects confusion, and proves genuine understanding through Socratic verification.

---

## 🌟 Key Features

### 1. 👩‍🏫 3D Interactive Animated AI Teacher
- **Interactive Three.js 3D Avatar**: Real-time rendering with expressive eye tracking (follows your cursor), natural blinking, rhythmic nodding, and animated mouth lipsync matched to speech audio.
- **Multiple Teacher Personas**:
  - **Prof. Ananya**: Friendly, bilingual mentor with spectacles and warm encouragement.
  - **Master Alan**: Energetic Science & Mathematics explorer.
  - **Dr. Selvi**: Patient literature and adaptive learning specialist.
- **Dynamic Emotional States**:
  - `explaining`: Rhythmic nod with interactive pointer gestures.
  - `puzzled / concerned`: Empathetic head tilt when student shows confusion.
  - `listening`: Attentive posture with real-time speech processing.
  - `celebrating`: Cheerful bounce with confetti fireworks when a concept is mastered.

### 2. 👁️ Smart Student Monitoring (Face & Reaction Sensor)
- **Webcam-based Face & Comprehension Tracking**:
  - Live HUD tracking eye contact, eyebrow tension (brow furrowing = confusion detector), head orientation, and smiling.
  - **Real-time Metrics**: Engagement Index (0–100%) and Confusion Level (0–100%).
  - **Privacy First**: 100% on-device local canvas processing — no video stream ever leaves your browser or gets recorded.
- **Proactive Intervention Engine**:
  - When sustained confusion (>60%) or student struggle is detected, the AI teacher automatically pauses and intervenes:
    > *"Hey Bhargavi, I noticed a little furrow on your brow! Don't worry at all—this concept trips up almost everyone at first. Let me explain it with a fun kitchen analogy..."*
  - Includes **Simulation Quick-Test Buttons** (🤔 Puzzled, 👀 Attentive, 😊 Understood, 🥱 Distracted) to easily test tutor reactions even without a webcam!

### 3. 🧠 Adaptive Teaching & Real Learning Proof
- **Socratic Concept Breakdown**: Topics broken into bite-sized concept steps with core ideas, analogies, and why it matters in real life.
- **One-Click Adaptive Adjustments**:
  - 🔁 *Repeat Concept*
  - 💡 *Explain Simpler*
  - 📖 *Give Everyday Analogy*
  - ❓ *I'm Confused / Stuck*
- **Explain-It-Back Challenge (Feynman Technique)**: Students write or speak the concept in their own words, and the AI teacher verifies whether they truly understand or just memorized words.

### 4. 🎙️ Natural Voice Interaction (Tamil & English)
- **Bilingual Spoken Audio**: Natural Web Speech Synthesis in English and Tamil (தமிழ்).
- **Voice Recognition (STT)**: Microphone button to ask questions naturally via speech with live transcript.
- **Bilingual Subtitles**: Simultaneous English and Tamil text display for every explanation.

### 5. 🖍️ Interactive Whiteboard & Dynamic Simulations
- **Live Concept Diagrams**:
  - *Biology*: Photosynthesis chloroplast light reactor and chemical formulas ($6\text{CO}_2 + 6\text{H}_2\text{O} \to \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2$).
  - *Mathematics*: Interactive Parabola curve generator with sliders for curvature $a$ and vertex position.
  - *Physics*: Newton's Second Law ($F = ma$) interactive Force & Mass slider simulator.
  - *Computer Science*: Python loop control flow and infinite loop prevention logic.
- **Student Annotation Canvas**: Pen, highlighter, color palette, and eraser to annotate or doodle directly on the board.

### 6. 📁 Study Materials & Notes/PDF Upload Lab
- Upload PDF, TXT, or markdown study notes.
- Paste school syllabus or textbook chapters.
- The AI teacher immediately extracts key concepts and generates an interactive step-by-step lesson with custom quizzes and whiteboard flowcharts.

### 7. 🏆 Student Mastery & Progress Intelligence Dashboard
- **Learning XP & Streak Tracking** (Daily consistency tracker).
- **Confusion Events Resolved Counter** (Proof that student was unstuck and mastered difficulties).
- **Verifiable Certificate of Conceptual Mastery** complete with verification ID.

---

## 🚀 Getting Started

The development server is running at:
```bash
http://localhost:5173
```

To run manually:
```powershell
cd C:\Users\BHARGAVI\.gemini\antigravity\scratch\edumate-ai
npm run dev
```

To build for production:
```powershell
npm run build
```
