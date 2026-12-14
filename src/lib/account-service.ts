import { randomUUID } from 'node:crypto';
import { AppError, type Profile } from './domain.ts';
import type { Database } from './school-service.ts';

/**
 * Data-subject rights for one member: see what Akoizo holds (GDPR Art. 15/20, CCPA "right to
 * know", FERPA inspection), and erase it (GDPR Art. 17, CCPA deletion, COPPA parental deletion).
 *
 * Both work from the Firebase uid, not an active profile, so a student who has already left a
 * community, or whose community was closed, can still download and delete their records.
 */

type Row = Record<string, string | number | null>;

/** Tables keyed by the member as a learner. Every one is exported and erased. */
const learnerTables = [
  'assignments',
  'test_attempts',
  'points_ledger',
  'practice_submissions',
  'lesson_progress',
  'event_selections',
  'team_slots',
  'ranked_assignments',
  'study_assignments',
  'study_results',
  'lesson_answers',
  'lesson_drafts',
  'lesson_parts',
  'presentation_slide_scores',
  'presentation_results',
  'attendance_audience',
  'attendance_records',
] as const;

async function memberRow(db: Database, uid: string) {
  return db.get(
    'SELECT id,email,display_name,role,school_id,division,created_at,public_profile FROM users WHERE firebase_uid=?',
    uid,
  );
}

/** Everything Akoizo stores about this member, as one JSON document. */
export async function exportAccount(db: Database, identity: { uid: string; email?: string }) {
  const user = await memberRow(db, identity.uid);
  const exportedAt = new Date().toISOString();
  if (!user)
    return {
      exportedAt,
      account: { email: identity.email ?? null },
      note: 'You have a sign-in account but never joined a school community, so Akoizo holds no other records about you.',
    };
  const id = String(user.id);
  const records: Record<string, Row[]> = {};
  for (const table of learnerTables)
    records[table] = await db.all(`SELECT * FROM ${table} WHERE student_id=?`, id);
  records.notebooks = await db.all('SELECT * FROM notebooks WHERE owner_id=?', id);
  records.notes = await db.all('SELECT * FROM notes WHERE owner_id=?', id);
  records.note_images = await db.all(
    'SELECT id,note_id,data,bytes,created_at FROM note_images WHERE owner_id=?',
    id,
  );
  records.presentation_answers = await db.all(
    'SELECT * FROM presentation_answers WHERE user_id=?',
    id,
  );
  // AI-generated study materials are not personal data; their titles show what was made.
  records.binders = await db.all(
    'SELECT id,event_id,title,level,status,division,created_at FROM binders WHERE creator_id=?',
    id,
  );
  records.cheat_sheets = await db.all(
    'SELECT id,event_id,title,level,status,division,created_at FROM cheat_sheets WHERE creator_id=?',
    id,
  );
  records.saved_courses = await db.all(
    'SELECT id,event_id,title,level,division,created_at FROM saved_courses WHERE creator_id=?',
    id,
  );
  if (user.role === 'instructor') {
    records.assignments_given = await db.all('SELECT * FROM assignments WHERE instructor_id=?', id);
    records.study_assignments_given = await db.all(
      'SELECT * FROM study_assignments WHERE instructor_id=?',
      id,
    );
    records.ranked_tests_created = await db.all(
      'SELECT id,event_id,title,minutes,question_count,max_score,created_at FROM ranked_tests WHERE instructor_id=?',
      id,
    );
    records.attendance_workshops = await db.all(
      'SELECT * FROM attendance_workshops WHERE instructor_id=?',
      id,
    );
  }
  const school = await db.get(
    `SELECT s.name, sc.community_id FROM schools s LEFT JOIN school_communities sc ON sc.school_id=s.id WHERE s.id=?`,
    String(user.school_id),
  );
  return {
    exportedAt,
    account: {
      id,
      email: user.email,
      displayName: user.display_name,
      role: user.role,
      division: user.division,
      joinedAt: user.created_at,
      visibleToOtherSchools: Number(user.public_profile) === 1,
      school: school ? { name: school.name, community: school.community_id } : null,
    },
    records,
  };
}

/**
 * Erase the member's personal data in one transaction. A student's row and every record keyed to
 * it are deleted. An instructor's row is anonymized instead, because assignments, ranked tests and
 * workshops they created belong to their school community and point at it. Published library items
 * (binders, cheat sheets, courses) contain no personal data and are detached from the member.
 * Returns true when a community membership existed.
 */
export async function deleteAccountData(db: Database, uid: string) {
  const user = await memberRow(db, uid);
  if (!user) return false;
  const id = String(user.id);
  const detached = `deleted:${randomUUID()}`;
  const hosted = 'SELECT id FROM presentation_sessions WHERE host_id=?';
  const statements: { sql: string; args: (string | number | null)[] }[] = [
    {
      sql: `DELETE FROM presentation_answers WHERE user_id=? OR session_id IN (${hosted})`,
      args: [id, id],
    },
    {
      sql: `DELETE FROM presentation_members WHERE user_id=? OR session_id IN (${hosted})`,
      args: [id, id],
    },
    { sql: 'DELETE FROM presentation_sessions WHERE host_id=?', args: [id] },
    // Children before parents: submissions and ledger rows reference test attempts.
    { sql: 'DELETE FROM practice_submissions WHERE student_id=?', args: [id] },
    { sql: 'DELETE FROM points_ledger WHERE student_id=?', args: [id] },
    ...learnerTables
      .filter((t) => t !== 'practice_submissions' && t !== 'points_ledger')
      .map((table) => ({ sql: `DELETE FROM ${table} WHERE student_id=?`, args: [id] })),
    { sql: 'DELETE FROM member_presence WHERE user_id=?', args: [id] },
    { sql: 'DELETE FROM note_images WHERE owner_id=?', args: [id] },
    { sql: 'DELETE FROM notes WHERE owner_id=?', args: [id] },
    { sql: 'DELETE FROM notebooks WHERE owner_id=?', args: [id] },
    {
      sql: "DELETE FROM binder_pages WHERE binder_id IN (SELECT id FROM binders WHERE creator_id=? AND status<>'published')",
      args: [id],
    },
    { sql: "DELETE FROM binders WHERE creator_id=? AND status<>'published'", args: [id] },
    { sql: 'UPDATE binders SET creator_id=? WHERE creator_id=?', args: [detached, id] },
    { sql: "DELETE FROM cheat_sheets WHERE creator_id=? AND status<>'published'", args: [id] },
    { sql: 'UPDATE cheat_sheets SET creator_id=? WHERE creator_id=?', args: [detached, id] },
    { sql: 'UPDATE saved_courses SET creator_id=? WHERE creator_id=?', args: [detached, id] },
  ];
  if (user.role === 'student') {
    statements.push(
      { sql: 'DELETE FROM departed_members WHERE user_id=?', args: [id] },
      { sql: 'DELETE FROM users WHERE id=?', args: [id] },
    );
  } else {
    statements.push(
      {
        sql: `UPDATE users SET email='', display_name=NULL, public_profile=0, firebase_uid=? WHERE id=?`,
        args: [`deleted:${id}`, id],
      },
      { sql: 'INSERT OR IGNORE INTO departed_members (user_id) VALUES (?)', args: [id] },
    );
  }
  await db.batch(statements, 'immediate');
  return true;
}

/** Whether a student appears to other schools and on the public leaderboard. Off by default. */
export async function publicProfileFor(db: Database, profile: Profile) {
  const row = await db.get('SELECT public_profile FROM users WHERE id=?', profile.id);
  return Number(row?.public_profile) === 1;
}
export async function setPublicProfile(db: Database, profile: Profile, visible: unknown) {
  if (profile.role !== 'student')
    throw new AppError(403, 'Only students appear in rankings and the student directory.');
  if (typeof visible !== 'boolean') throw new AppError(400, 'Choose whether to be visible.');
  await db.batch(
    [
      {
        sql: 'UPDATE users SET public_profile=? WHERE id=? AND school_id=?',
        args: [visible ? 1 : 0, profile.id, profile.schoolId],
      },
    ],
    'immediate',
  );
  return { publicProfile: visible };
}
