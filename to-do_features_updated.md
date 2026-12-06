# FX To-Do App: Updated Feature Plan

Status key: **Built** (working in the code), **Partial** (exists but needs work), **Planned** (not built yet), **Remove** (drop or replace).

---

## Part 1: Original Features

### 🔐 Authentication System
- Registration, login, logout: **Built** (JWT with `protect` middleware, bcrypt via `bcryptjs`)
- User profile (username, email, preferences): **Built** (Settings page)
- Avatar: **Not built**. Low priority; remove from the plan unless you want it.

### 📝 Task Management
- Create, edit, delete, mark complete: **Built**
- Priority (low, medium, high): **Built**
- Deadlines (date and time): **Built**
- Descriptions and categories: **Built**
- Subtasks (checklist): **Built** (toggle route exists)

### 🎯 Goal Management
- Long-term goals, link tasks, % progress, deadlines: **Built**

### 🔁 Habit Tracking
- Create habits, streaks, mark done for the day: **Built**
- Longest streak: **Built**
- Daily, weekly, custom frequency: **Partial**. The Today page only shows `daily` habits, so weekly and custom habits are not shown there.
- Habit history calendar: **Partial**. `HabitCalendar.jsx` shows 30 days for one habit. It uses UTC dates, so between midnight and 1 a.m. in Nigeria it can show the wrong day. Fix with a local-date helper.

### 📊 Dashboard
- Totals (total, completed, pending, missed): **Built**
- Trend, priority, and category charts: **Built** (Recharts)
- Daily and weekly summary: **Partial**. The trend covers 7 days, but there is no explicit weekly summary.
- Recent activity feed: **Built** (Timeline page)

### 🧬 Smart Features (AI-like)
- Task suggestions, auto-grouping, behavior-based reminders, productivity insights: **Not built**
- **Recommendation:** remove these from the current plan. Revisit after the core features have a few months of real data, since they need history to be useful.

### ⏰ Reminders and Notifications
- Deadline and habit reminders (server intervals): **Built**
- Browser notifications: **Built** (Pomodoro and Settings)
- Email notifications: **Not built**. Optional. Remove from Phase 1.
- Recurring reminders: **Partial**

### 🎮 Gamification
- XP, levels, streak bonuses, achievements, XP log: **Built**
- Penalties for missed tasks: **Not confirmed**. Check the server controllers before relying on it.
- Pomodoro XP and "minutes focused": **Partial**. Calculated in the browser with `sessions * 25` and `sessions * 20`, so they reset on refresh. Replace with server-saved sessions (see Part 2).

### 🕒 Timeline and Activity Log
- Activity history, filters (tasks, habits, goals), load more: **Built**

### 🔍 Search and Filters
- Search by keyword, status, priority: **Built**
- Filter by category and date: **Partial**. Category and date filters are not in the Tasks page yet.

### 🗂️ Organization
- Categories: **Built**
- Tags or labels: **Not built**. Remove unless you need more than categories.
- Drag-and-drop: **Not built**. Optional. Remove from Phase 1.

### 🎨 UI and UX
- Dark mode, glassmorphism, responsive layout, animations: **Built**
- Custom themes (accent colour, 12h/24h): **Built**

### ⚙️ Settings
- Profile, password, notifications, appearance, time format: **Built**

### 💾 Data and Storage
- Database: **Built** on **MySQL**. The planning file says MongoDB; **change this to MySQL**.
- Backup and restore: **Not built**. Optional. Add a simple SQL dump script before going live with real data.

### 🔐 Security
- Input validation: **Partial**. Check each controller for required fields and types.
- Secure endpoints: **Built** (`protect` on routes)
- XSS and CSRF protection: **Partial**. The app uses bearer tokens in headers, which lowers CSRF risk. Review any places where user text is rendered as HTML.

### 🌐 Future Features (Phase 2+)
- Voice input, AI assistant, calendar integration, collaboration, public/private mode, mobile app, offline PWA: **Planned, later**. The PWA setup (`manifest.json`, service worker) already exists in the client.

### 🎵 Bonus Features
- Pomodoro timer: **Built**
- Focus mode: **Partial**. The Pomodoro page is there, but no distraction-free view.
- Background music: **Not built**. Remove from the plan.
- Notes and journal: **Not built**. Covered by the course library notes in Part 2.

### 🧪 Admin and Developer
- Admin dashboard, user analytics, error logging: **Not built**. Add a basic error log on the server early, since it helps when Render deployments fail.

---

## Part 2: New Features

### 2.1 Daily Check-in (Momentum core)
**What it does:** Each day you set up to three priorities and answer three yes/no questions: studied, worked on a project, reached out to someone.

**Needed:**
- Table: `daily_checkins` (`user_id`, `date`, `priority_1..3`, `studied`, `worked_on_project`, `reached_out`), with a unique key on (`user_id`, `date`)
- Routes: `POST /api/checkins` (save or update today), `GET /api/checkins?from=&to=`
- Client: a check-in card on the **Today** page

**Note:** Today already shows tasks and habits. The check-in sits above them, so the page becomes the daily starting point.

### 2.2 Consistency Graph
**What it does:** A 90-day heatmap. Each day is shaded by how many things you completed: habits, tasks, study sessions, and check-in items.

**Needed:**
- Server: `GET /api/stats/consistency?days=90`, which returns one count per day, combining habit logs, completed tasks, study sessions, and check-in items
- Client: `ConsistencyGraph.jsx`, based on `HabitCalendar.jsx`'s grid layout, using local dates
- Client: `fetchConsistency` in `api/stats.js`
- Place it on the **Dashboard** or a new **Progress** page

**Note:** Pick a range (90 days or a full year) before writing the query. The grid size depends on it.

### 2.3 Study Session Logging
**What it does:** When a Pomodoro focus session finishes, it is saved to the server with its course and duration. Real study hours show on the dashboard.

**Needed:**
- Table: `study_sessions` (`user_id`, `course_id` nullable, `minutes`, `started_at`, `completed` boolean)
- Routes: `POST /api/sessions`, `GET /api/sessions/summary?days=7`
- Client: save each completed session from `Pomodoro.jsx`; replace the `sessions * 25` and `sessions * 20` estimates with server totals
- Client: optional course selector on the timer, once courses exist (2.5)

**Remove:** the hardcoded `sessions * 25` and `sessions * 20` values in `Pomodoro.jsx`.

### 2.4 Coding Log
**What it does:** A daily entry with hours spent programming and a short note on what you built or learned. This becomes evidence for internships and freelance work.

**Needed:**
- Table: `coding_logs` (`user_id`, `date`, `hours`, `note`), unique on (`user_id`, `date`)
- Routes: `PUT /api/coding/:date`, `GET /api/coding?from=&to=`
- Client: small form on the Today page, and a chart on the Progress page

### 2.5 Course Library
**What it does:** Track the courses you're taking. Each course has a name, lecturer, semester, status, and optional deadlines or exam dates.

**Needed:**
- Table: `courses` (`user_id`, `name`, `code`, `lecturer`, `semester`, `status` in-progress or completed)
- Table: `course_deadlines` (`course_id`, `title`, `due_at`), or reuse the existing tasks table with a course link
- Routes: full CRUD at `/api/courses`
- Client: new **Courses** page and a sidebar entry in `Sidebar.jsx`
- Deadlines appear on the **Today** page

### ✅ 2.6 PDF Library
**What it does:** Upload PDFs, tag them by course or topic, search and filter, open them in the browser, and remember the last page you read.

**Needed:**
- Server dependency: `multer` for uploads
- Table: `library_files` (`user_id`, `course_id` nullable, `title`, `original_name`, `stored_path`, `size_bytes`, `last_page`, `uploaded_at`)
- Routes: `POST /api/library` (upload), `GET /api/library`, `GET /api/library/:id/file`, `PATCH /api/library/:id` (last page, tags), `DELETE /api/library/:id`
- Storage: local `uploads/` folder for development. **Before deploying to Render**, move to persistent or cloud storage (Cloudinary or S3-compatible), because Render's free disk can reset.
- Limits: restrict to PDF MIME type and set a max file size (for example 20 MB)
- Client: new **Library** page with upload, list, and an in-browser viewer (an `<iframe>` or `<object>` tag)

### ✅ 2.7 Notes per Course or File
**What it does:** Short notes linked to a course or a library file.

**Needed:**
- Table: `notes` (`user_id`, `course_id` nullable, `library_file_id` nullable, `body`, `created_at`)
- Routes: `GET` and `POST /api/notes`
- Client: notes panel on the Courses and Library pages

### 2.8 Money Section (later)
**What it does:** Track Fiverr income, expenses, and a savings goal.

**Needed:**
- Tables: `income_entries`, `expense_entries`, `savings_goals`
- Routes and a Money page

**Status:** Phase 3. Build after the course library and PDF library are working.

### 2.9 People Section (later)
**What it does:** A short list of people to check in with each week, including the Boys.

**Needed:**
- Table: `contacts` (`user_id`, `name`, `last_contacted_at`, `notes`)
- Client: a weekly check-in list on the Today page

**Status:** Phase 3.

---

## Part 3: What to Remove or Change

| Item | Where | Action |
|---|---|---|
| Hardcoded XP and minutes in Pomodoro | `Pomodoro.jsx` | Replace with server data (2.3) |
| UTC date in calendar and Today | `HabitCalendar.jsx`, `Today.jsx` | Use a local-date helper |
| Daily-only habits on Today | `Today.jsx` | Show weekly and custom habits too |
| MongoDB in the planning doc | `to-do_features.md` | Change to MySQL |
| Smart AI features | Planning doc | Remove for now |
| Background music, email notifications, drag-and-drop, tags | Planning doc | Remove from Phase 1 |
| Placeholder `index.html` | Root of the repo | Confirm it's not in use; Vite uses `client/index.html` |
| Default API URL to production | `api/axios.js` | Set `VITE_API_URL` locally so development doesn't touch live data |
| `dotenv.config()` after route requires | `server/index.js` | Move it to the top of the file |
| Duplicate `Habits_1.jsx` and `Today_1.jsx` | Your local copies | Keep the working versions; delete the copies once confirmed |

---

## Part 4: Phases

**Phase 1 (now):**
1. Local dev setup (`VITE_API_URL`, `.env` check)
2. Study session logging (2.3)
3. Consistency graph (2.2)
4. Daily check-in (2.1)
5. Coding log (2.4)

**Phase 2:**
6. Course library (2.5)
7. Notes (2.7)
8. PDF library with local storage (2.6)

**Phase 3:**
9. Cloud storage for PDFs, then deploy
10. Money section (2.8)
11. People section (2.9)
12. Smart features, if the data supports them

---

## Open Questions
- Consistency range: 90 days or a full year?
- Do the PDF files need to be shared with anyone, or private to you?
- Keep the Smart Features in the plan, or drop them completely?