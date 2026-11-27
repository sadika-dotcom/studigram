# 🏆 Studigram: AI-Powered Collaborative Visual Learning Platform

**Track:** Educational Problem Solver  
**Advanced Challenges:** A02 (Intelligent Decisions & Optimization), A07 (Automated Multi-Step Workflow)

## 📖 The Vision
Students don't struggle because they lack information; they struggle because they lack **structure**. Traditional platforms provide endless notes, but fail to answer the fundamental questions: *"Where do I start?"* and *"How do these concepts connect?"*

**Studigram** solves this by transforming complex academic subjects into structured, visual, and interactive learning journeys. Powered by AI and backed by a deterministic validation engine, Studigram doesn't just generate text—it builds a logical, interactive roadmap for any subject in the world.

## ✨ Core Features
* **🧠 Universal AI Generation:** Type *any* topic (Data Structures, Organic Chemistry, Cell Biology). The engine instantly constructs a logical, branching curriculum tree.
* **🎨 Visual Roadmap Studio:** A Y2K-aesthetic interactive canvas (React Flow + Dagre) that auto-layouts complex trees without overlapping, ensuring a clean learning path.
* **📝 Academic Quiz Engine:** Generates 10-question, university-level multiple-choice quizzes for specific concepts, complete with inline explanations and an aesthetic "Notebook" final scorecard.
* **📺 Contextual Learning:** Instantly fetches the most relevant YouTube tutorials for the specific node clicked—no more 8-hour bootcamps for a 5-minute concept.
* **🔐 Seamless Auth:** Secure Supabase authentication featuring a custom **One-Click Demo Login** for frictionless judging.

## 🧠 Advanced Challenge Implementations

### A02 — Intelligent Decisions & Optimization
We didn't just prompt an LLM and hope for the best. We built a **Deterministic Graph Validation Engine** on the backend.
* **Topological Sorting:** When Gemini generates a roadmap, our backend builds a dependency graph and runs a cycle-detection algorithm. 
* **Error Correction:** If the AI hallucinates a circular prerequisite (e.g., *A requires B, but B requires A*), the backend detects the loop, rejects the output, and serves a valid alternative, ensuring the learning path is mathematically sound.

### A07 — Automated Multi-Step Workflow & Failure Handling
We treated AI like an unreliable microservice and built a fault-tolerant pipeline around it.
* **Graceful Degradation:** If the Gemini API hits a rate limit (429 error), times out, or returns malformed JSON, the backend seamlessly intercepts the failure and serves a highly specific, pre-validated academic fallback roadmap.
* **Zero Downtime:** The judges and users will *never* see a blank screen or a crash, regardless of API limits or network conditions.

## 🛠️ Technology Stack
* **Frontend:** Next.js (App Router), Tailwind CSS, React Flow (Canvas), Dagre (Auto-layout).
* **Backend:** Next.js Serverless API Routes.
* **Database & Auth:** Supabase (PostgreSQL).
* **AI Integration:** Google Gemini (`gemini-1.5-flash` with strict JSON response enforcement).
* **Deployment:** Netlify (Live UI & Serverless Functions), GitHub.

## 🚀 Live Demo
**Check out the live application here:** [https://studigram-sadika.netlify.app](https://studigram-sadika.netlify.app)

## ⚙️ Local Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/sadika-dotcom/studigram.git
cd studigram

# 2. Install dependencies
npm install
3. Set up Environment Variables
Create a .env.local file in the root directory and add the following keys:

env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
4. Run the app

bash
npm run dev
🧪 How to Test (For Judges)
Go to the Live Demo.

Click the "One-Click Demo Login" on the login screen (no credentials needed).

In the top search bar, type "Data Structure" and click GENERATE.EXE.

Watch the AI build the visual tree. Click on any node (e.g., "Arrays").

Click "FIND TUTORIALS" to see contextual videos.

Click "START 10-QUESTION QUIZ" to take an interactive academic test.

🚧 Architectural Scoping & Limitations
Roadmap Persistence: The platform heavily focuses on the generation and interactivity of roadmaps. While the Supabase schema is fully designed for community sharing/bookmarking, full DB persistence of user-generated roadmaps is scoped as a future feature.

API Resilience: The YouTube integration utilizes a curated fallback dictionary of highly-rated educational videos in the event that the YouTube Data API quota is exceeded.
