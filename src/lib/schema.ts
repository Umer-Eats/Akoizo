import { eventsForDivision } from './events.ts';
import { eventKey } from './domain.ts';

// Division columns were added after launch; rows that predate Division B stay Division C.
// initializeDatabase adds the columns to older databases, then builds these indexes.
export const divisionMigrations = [
  "ALTER TABLE binders ADD COLUMN division TEXT NOT NULL DEFAULT 'C'",
  "ALTER TABLE cheat_sheets ADD COLUMN division TEXT NOT NULL DEFAULT 'C'",
  // Privacy by default: a student appears to other schools and on the public leaderboard only
  // after choosing to in Settings. Existing students start hidden.
  'ALTER TABLE users ADD COLUMN public_profile INTEGER NOT NULL DEFAULT 0',
];
export const divisionIndexes = [
  'CREATE INDEX IF NOT EXISTS idx_binders_division ON binders(division,status,event_id,generated_at,id)',
  'CREATE INDEX IF NOT EXISTS idx_cheat_sheets_division ON cheat_sheets(division,status,event_id,created_at,id)',
];

export const schema = [
  `CREATE TABLE IF NOT EXISTS attendance_workshops (
    id TEXT PRIMARY KEY, school_id TEXT NOT NULL REFERENCES schools(id), instructor_id TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL, opens_at TEXT NOT NULL, closes_at TEXT NOT NULL, timezone TEXT NOT NULL,
    location_name TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL,
    code TEXT NOT NULL UNIQUE, cancelled INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_attendance_school ON attendance_workshops(school_id,opens_at)',
  `CREATE TABLE IF NOT EXISTS attendance_audience (
    workshop_id TEXT NOT NULL REFERENCES attendance_workshops(id), student_id TEXT NOT NULL REFERENCES users(id),
    PRIMARY KEY(workshop_id,student_id))`,
  `CREATE TABLE IF NOT EXISTS attendance_records (
    workshop_id TEXT NOT NULL REFERENCES attendance_workshops(id), student_id TEXT NOT NULL REFERENCES users(id),
    checked_in_at TEXT NOT NULL, distance_meters REAL NOT NULL, accuracy_meters REAL NOT NULL,
    PRIMARY KEY(workshop_id,student_id))`,
  `CREATE TABLE IF NOT EXISTS member_presence (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, last_seen INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS saved_courses (
    id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, event_id TEXT NOT NULL,
    division TEXT NOT NULL CHECK(division IN ('B','C')), title TEXT NOT NULL,
    level TEXT NOT NULL CHECK(level IN ('regional','state','national')),
    school_name TEXT NOT NULL, created_at TEXT NOT NULL, content_json TEXT NOT NULL,
    content_hash TEXT NOT NULL, UNIQUE(creator_id,content_hash))`,
  'CREATE INDEX IF NOT EXISTS idx_courses_library ON saved_courses(division,event_id,created_at,id)',
  `CREATE TABLE IF NOT EXISTS binders (
    id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, event_id TEXT NOT NULL,
    title TEXT NOT NULL, level TEXT NOT NULL, page_count INTEGER NOT NULL CHECK(page_count BETWEEN 10 AND 400),
    completed_pages INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL CHECK(status IN ('generating','ready','published','cancelled')),
    school_name TEXT NOT NULL, created_at TEXT NOT NULL, generated_at TEXT,
    input_json TEXT NOT NULL, plan_json TEXT NOT NULL, images_json TEXT NOT NULL,
    lease_token TEXT, lease_until INTEGER, attempts INTEGER NOT NULL DEFAULT 0,
    division TEXT NOT NULL DEFAULT 'C')`,
  `CREATE TABLE IF NOT EXISTS binder_pages (binder_id TEXT NOT NULL REFERENCES binders(id) ON DELETE CASCADE,
    page_index INTEGER NOT NULL, content_json TEXT NOT NULL, PRIMARY KEY(binder_id,page_index))`,
  'CREATE INDEX IF NOT EXISTS idx_binders_library ON binders(status,event_id,generated_at,id)',
  'CREATE INDEX IF NOT EXISTS idx_binders_creator ON binders(creator_id,created_at)',
  `CREATE TABLE IF NOT EXISTS cheat_sheets (
    id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, event_id TEXT NOT NULL,
    title TEXT NOT NULL, school_name TEXT NOT NULL, level TEXT NOT NULL CHECK(level IN ('regional','state','national')),
    created_at TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('generating','draft','published','failed')),
    has_exclusions INTEGER NOT NULL, image_count INTEGER NOT NULL, exclusions TEXT NOT NULL,
    content_json TEXT NOT NULL, images_json TEXT NOT NULL, division TEXT NOT NULL DEFAULT 'C')`,
  'CREATE INDEX IF NOT EXISTS idx_cheat_sheets_library ON cheat_sheets(status,event_id,created_at,id)',
  'CREATE INDEX IF NOT EXISTS idx_cheat_sheets_creator ON cheat_sheets(creator_id,created_at)',
  'CREATE TABLE IF NOT EXISTS app_migrations (id TEXT PRIMARY KEY)',
  `CREATE TABLE IF NOT EXISTS departed_members (user_id TEXT PRIMARY KEY, departed_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS closed_communities (school_id TEXT PRIMARY KEY, closed_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS schools (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS school_communities (
    school_id TEXT PRIMARY KEY REFERENCES schools(id) ON DELETE CASCADE,
    community_id TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, firebase_uid TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
    display_name TEXT, role TEXT NOT NULL CHECK(role IN ('student','instructor')),
    school_id TEXT NOT NULL REFERENCES schools(id), division TEXT CHECK(division IN ('A','B','C')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')), public_profile INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, name TEXT NOT NULL, division TEXT NOT NULL CHECK(division IN ('A','B','C')),
    category TEXT NOT NULL, type TEXT NOT NULL, season TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS assignments (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id),
    instructor_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    type TEXT NOT NULL CHECK(type IN ('Practice','Ranked')), due_date TEXT NOT NULL, test_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), completed_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS test_attempts (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    type TEXT NOT NULL CHECK(type IN ('Practice','Ranked')), score INTEGER NOT NULL, max_score INTEGER NOT NULL,
    points_awarded INTEGER NOT NULL DEFAULT 0, started_at TEXT NOT NULL, completed_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS points_ledger (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT REFERENCES events(id),
    test_attempt_id TEXT REFERENCES test_attempts(id), points INTEGER NOT NULL, reason TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS practice_submissions (
    id TEXT PRIMARY KEY REFERENCES test_attempts(id), student_id TEXT NOT NULL REFERENCES users(id),
    test_id TEXT NOT NULL, result_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_practice_student_test ON practice_submissions(student_id,test_id,created_at)',
  `CREATE TABLE IF NOT EXISTS lesson_progress (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    lesson_id TEXT NOT NULL, completed_at TEXT NOT NULL, PRIMARY KEY(student_id, event_id, lesson_id))`,
  `CREATE TABLE IF NOT EXISTS event_selections (student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    division TEXT NOT NULL CHECK(division IN ('A','B','C')), event_id TEXT NOT NULL REFERENCES events(id),
    PRIMARY KEY(student_id, division, event_id))`,
  `CREATE TABLE IF NOT EXISTS enrollment_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_assignments_student ON assignments(student_id)',
  'CREATE INDEX IF NOT EXISTS idx_test_attempts_student ON test_attempts(student_id)',
  'CREATE INDEX IF NOT EXISTS idx_points_ledger_student ON points_ledger(student_id)',
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_pending_assignment ON assignments(student_id,event_id,type,due_date) WHERE completed_at IS NULL',
  `CREATE TABLE IF NOT EXISTS teams (id TEXT PRIMARY KEY, school_id TEXT NOT NULL REFERENCES schools(id), name TEXT NOT NULL,
    division TEXT NOT NULL CHECK(division IN ('A','B','C')), created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS team_slots (team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, event_id TEXT NOT NULL REFERENCES events(id),
    slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 2), student_id TEXT NOT NULL REFERENCES users(id),
    PRIMARY KEY(team_id, event_id, slot), UNIQUE(team_id, event_id, student_id))`,
  `CREATE TABLE IF NOT EXISTS ranked_tests (id TEXT PRIMARY KEY, school_id TEXT NOT NULL REFERENCES schools(id),
    instructor_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id), title TEXT NOT NULL,
    minutes INTEGER NOT NULL, question_count INTEGER NOT NULL, max_score REAL NOT NULL, sources_json TEXT NOT NULL,
    paper_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ranked_assignments (id TEXT PRIMARY KEY, test_id TEXT NOT NULL REFERENCES ranked_tests(id),
    student_id TEXT NOT NULL REFERENCES users(id), due_date TEXT NOT NULL, assigned_at TEXT NOT NULL, started_at TEXT,
    draft_json TEXT, violations INTEGER NOT NULL DEFAULT 0, submitted_at TEXT, result_json TEXT, released_at TEXT,
    UNIQUE(test_id, student_id))`,
  `CREATE TABLE IF NOT EXISTS study_assignments (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id),
    instructor_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    kind TEXT NOT NULL CHECK(kind IN ('Lesson','Unit','Lab','Presentation')), target_id TEXT NOT NULL, title TEXT NOT NULL,
    due_date TEXT NOT NULL, assigned_at TEXT NOT NULL, completed_at TEXT,
    UNIQUE(student_id, event_id, kind, target_id))`,
  // Presentations: a student's best score on each activity slide, kept across every solo run and
  // live session, so a deck can be completed over several days and sessions.
  `CREATE TABLE IF NOT EXISTS presentation_slide_scores (student_id TEXT NOT NULL REFERENCES users(id),
    event_id TEXT NOT NULL REFERENCES events(id), lesson_id TEXT NOT NULL, slide_id TEXT NOT NULL,
    earned REAL NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('solo','live')), updated_at TEXT NOT NULL,
    PRIMARY KEY(student_id, event_id, lesson_id, slide_id))`,
  // A completed deck: written once every graded activity has a score; the score is the sum of the
  // best per-slide scores and keeps rising as the student improves.
  `CREATE TABLE IF NOT EXISTS presentation_results (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    lesson_id TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('solo','live')), score REAL NOT NULL, max_score REAL NOT NULL,
    completed_at TEXT NOT NULL, PRIMARY KEY(student_id, event_id, lesson_id))`,
  // A live presentation one member hosts and classmates in the same school join by code.
  `CREATE TABLE IF NOT EXISTS presentation_sessions (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE,
    school_id TEXT NOT NULL REFERENCES schools(id), host_id TEXT NOT NULL REFERENCES users(id),
    event_id TEXT NOT NULL REFERENCES events(id), lesson_id TEXT NOT NULL, slide INTEGER NOT NULL DEFAULT 0,
    revealed INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL CHECK(status IN ('live','ended')),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_presentation_sessions_school ON presentation_sessions(school_id,status,event_id)',
  `CREATE TABLE IF NOT EXISTS presentation_members (session_id TEXT NOT NULL REFERENCES presentation_sessions(id),
    user_id TEXT NOT NULL REFERENCES users(id), display_name TEXT NOT NULL, joined_at TEXT NOT NULL,
    last_seen INTEGER NOT NULL, PRIMARY KEY(session_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS presentation_answers (session_id TEXT NOT NULL REFERENCES presentation_sessions(id),
    user_id TEXT NOT NULL REFERENCES users(id), slide_id TEXT NOT NULL, answer TEXT NOT NULL,
    earned REAL NOT NULL, answered_at TEXT NOT NULL, PRIMARY KEY(session_id, user_id, slide_id))`,
  // The latest graded submission of one lesson or lab. Lab scores are an accuracy out of 100.
  `CREATE TABLE IF NOT EXISTS study_results (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    kind TEXT NOT NULL CHECK(kind IN ('Lesson','Lab')), target_id TEXT NOT NULL, score REAL NOT NULL, max_score REAL NOT NULL,
    submitted_at TEXT NOT NULL, PRIMARY KEY(student_id, event_id, kind, target_id))`,
  // Checkpoint answers, checked one question at a time. Multiple choice is graded by the key,
  // written answers by AI, or by the student against the model answer when AI is unavailable.
  `CREATE TABLE IF NOT EXISTS lesson_answers (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    lesson_id TEXT NOT NULL, question_id TEXT NOT NULL, answer TEXT NOT NULL, correct INTEGER NOT NULL CHECK(correct IN (0,1)),
    graded_by TEXT NOT NULL CHECK(graded_by IN ('key','ai','self')), feedback TEXT, checked_at TEXT NOT NULL,
    PRIMARY KEY(student_id, event_id, lesson_id, question_id))`,
  // Checkpoint answers typed or chosen but not yet checked, so a student can pick up where they
  // left off on any device. A draft is removed once its question is checked.
  `CREATE TABLE IF NOT EXISTS lesson_drafts (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    lesson_id TEXT NOT NULL, question_id TEXT NOT NULL, answer TEXT NOT NULL, updated_at TEXT NOT NULL,
    PRIMARY KEY(student_id, event_id, lesson_id, question_id))`,
  // Each lesson stage a student has finished; graded stages also keep their accuracy.
  `CREATE TABLE IF NOT EXISTS lesson_parts (student_id TEXT NOT NULL REFERENCES users(id), event_id TEXT NOT NULL REFERENCES events(id),
    lesson_id TEXT NOT NULL, part TEXT NOT NULL CHECK(part IN ('learn','practice','labs','checkpoint')),
    score REAL, max_score REAL, completed_at TEXT NOT NULL, PRIMARY KEY(student_id, event_id, lesson_id, part))`,
  // Personal notebooks. Pages keep sanitized HTML plus plain text for search, and the
  // [[links]] and #tags found in it. Pasted images live in note_images as data URLs.
  `CREATE TABLE IF NOT EXISTS notebooks (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, title TEXT NOT NULL,
    event_id TEXT, division TEXT, color TEXT NOT NULL, sections_json TEXT NOT NULL, position REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_notebooks_owner ON notebooks(owner_id,position)',
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_notebooks_event ON notebooks(owner_id,division,event_id) WHERE event_id IS NOT NULL',
  `CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, notebook_id TEXT NOT NULL,
    section TEXT NOT NULL DEFAULT '', title TEXT NOT NULL, html TEXT NOT NULL, text TEXT NOT NULL,
    tags_json TEXT NOT NULL, links_json TEXT NOT NULL, pinned INTEGER NOT NULL DEFAULT 0, source_key TEXT,
    source_json TEXT, words INTEGER NOT NULL DEFAULT 0, position REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL, trashed_at TEXT)`,
  'CREATE INDEX IF NOT EXISTS idx_notes_owner ON notes(owner_id,notebook_id,position)',
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_notes_source ON notes(owner_id,source_key) WHERE source_key IS NOT NULL',
  `CREATE TABLE IF NOT EXISTS note_images (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, note_id TEXT NOT NULL,
    data TEXT NOT NULL, bytes INTEGER NOT NULL, created_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_note_images_owner ON note_images(owner_id,note_id)',
  'CREATE INDEX IF NOT EXISTS idx_teams_school ON teams(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_team_slots_student ON team_slots(student_id)',
  'CREATE INDEX IF NOT EXISTS idx_ranked_tests_school ON ranked_tests(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_ranked_assignments_student ON ranked_assignments(student_id)',
];
/**
 * Databases created before presentations allowed only lessons, units and labs in
 * study_assignments. SQLite cannot change a CHECK constraint, so initializeDatabase rebuilds the
 * table once with these statements, in one transaction, copying every row before the swap.
 */
const studyAssignmentColumns =
  'id,student_id,instructor_id,event_id,kind,target_id,title,due_date,assigned_at,completed_at';
export const studyAssignmentKindsRebuild = [
  'DROP TABLE IF EXISTS study_assignments_next',
  schema
    .find((sql) => sql.includes('TABLE IF NOT EXISTS study_assignments'))!
    .replace('IF NOT EXISTS study_assignments', 'study_assignments_next'),
  `INSERT INTO study_assignments_next (${studyAssignmentColumns}) SELECT ${studyAssignmentColumns} FROM study_assignments`,
  'DROP TABLE study_assignments',
  'ALTER TABLE study_assignments_next RENAME TO study_assignments',
];
export const eventSeeds = (['A', 'B', 'C'] as const).flatMap((division) =>
  eventsForDivision(division).map((event) => ({
    sql: 'INSERT OR IGNORE INTO events (id,name,division,category,type,season) VALUES (?,?,?,?,?,?)',
    args: [eventKey(division, event.id), event.name, division, event.category, event.type, '2027'],
  })),
);
