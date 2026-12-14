import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { schema, eventSeeds } from '../src/lib/schema.ts';
import type { Database } from '../src/lib/school-service.ts';
import type { Profile } from '../src/lib/domain.ts';
import {
  deleteAccountData,
  exportAccount,
  publicProfileFor,
  setPublicProfile,
} from '../src/lib/account-service.ts';

function fixture() {
  const raw = new DatabaseSync(':memory:');
  // Enforced foreign keys prove erasure deletes children before parents.
  raw.exec('PRAGMA foreign_keys=ON');
  for (const sql of schema) raw.exec(sql);
  for (const seed of eventSeeds) raw.prepare(seed.sql).run(...seed.args);
  const db: Database = {
    get: async (sql, ...args) => raw.prepare(sql).get(...args) as never,
    all: async (sql, ...args) => raw.prepare(sql).all(...args) as never,
    async batch(statements) {
      raw.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(({ sql, args }) => ({
          rowsAffected: Number(raw.prepare(sql).run(...args).changes),
          rows: [],
        }));
        raw.exec('COMMIT');
        return results;
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const run = (sql: string, ...args: (string | number)[]) => raw.prepare(sql).run(...args);
  const event = String(eventSeeds.find((s) => s.args[2] === 'C')!.args[0]);
  const now = '2026-12-01T00:00:00Z';
  run('INSERT INTO schools(id,name,password_hash) VALUES (?,?,?)', 'one', 'School-ONE', 'hash');
  for (const [id, role] of [
    ['s', 'student'],
    ['o', 'student'],
    ['t', 'instructor'],
  ])
    run(
      'INSERT INTO users(id,firebase_uid,email,display_name,role,school_id,division) VALUES (?,?,?,?,?,?,?)',
      id,
      `uid-${id}`,
      `${id}@private.test`,
      `Name ${id}`,
      role,
      'one',
      'C',
    );
  // The student's learning records, across every kind of table.
  run(
    'INSERT INTO test_attempts(id,student_id,event_id,type,score,max_score,started_at,completed_at) VALUES (?,?,?,?,?,?,?,?)',
    'att',
    's',
    event,
    'Practice',
    8,
    10,
    now,
    now,
  );
  run(
    'INSERT INTO practice_submissions(id,student_id,test_id,result_json,created_at) VALUES (?,?,?,?,?)',
    'att',
    's',
    'paper',
    '{}',
    now,
  );
  run(
    'INSERT INTO points_ledger(id,student_id,test_attempt_id,points,reason) VALUES (?,?,?,?,?)',
    'pts',
    's',
    'att',
    10,
    'practice',
  );
  run(
    'INSERT INTO lesson_answers(student_id,event_id,lesson_id,question_id,answer,correct,graded_by,checked_at) VALUES (?,?,?,?,?,?,?,?)',
    's',
    event,
    'l1',
    'q1',
    'my answer',
    1,
    'key',
    now,
  );
  run(
    'INSERT INTO notebooks(id,owner_id,title,color,sections_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?)',
    'nb',
    's',
    'My notes',
    'blue',
    '[]',
    now,
    now,
  );
  run(
    'INSERT INTO notes(id,owner_id,notebook_id,title,html,text,tags_json,links_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
    'note',
    's',
    'nb',
    'Diary',
    '<p>secret</p>',
    'secret',
    '[]',
    '[]',
    now,
    now,
  );
  run(
    'INSERT INTO note_images(id,owner_id,note_id,data,bytes,created_at) VALUES (?,?,?,?,?,?)',
    'img',
    's',
    'note',
    'data:image/png;base64,AA==',
    1,
    now,
  );
  for (const [id, status] of [
    ['published', 'published'],
    ['draft', 'ready'],
  ]) {
    run(
      'INSERT INTO binders(id,creator_id,event_id,title,level,page_count,status,school_name,created_at,input_json,plan_json,images_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      id,
      's',
      event,
      'Binder',
      'state',
      10,
      status,
      'School-ONE',
      now,
      '{}',
      '{}',
      '[]',
    );
    run('INSERT INTO binder_pages(binder_id,page_index,content_json) VALUES (?,?,?)', id, 0, '{}');
  }
  run('INSERT INTO teams(id,school_id,name,division) VALUES (?,?,?,?)', 'team', 'one', 'A', 'C');
  run(
    'INSERT INTO team_slots(team_id,event_id,slot,student_id) VALUES (?,?,?,?)',
    'team',
    event,
    0,
    's',
  );
  run(
    'INSERT INTO ranked_tests(id,school_id,instructor_id,event_id,title,minutes,question_count,max_score,sources_json,paper_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    'rt',
    'one',
    't',
    event,
    'Ranked',
    50,
    5,
    100,
    '[]',
    '{}',
    now,
  );
  for (const student of ['s', 'o'])
    run(
      'INSERT INTO ranked_assignments(id,test_id,student_id,due_date,assigned_at) VALUES (?,?,?,?,?)',
      `ra-${student}`,
      'rt',
      student,
      '2026-12-30',
      now,
    );
  run(
    'INSERT INTO attendance_workshops(id,school_id,instructor_id,title,opens_at,closes_at,timezone,location_name,latitude,longitude,code,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
    'ws',
    'one',
    't',
    'Practice',
    now,
    now,
    'UTC',
    'Gym',
    0,
    0,
    'CODE1',
    now,
  );
  run(
    'INSERT INTO attendance_records(workshop_id,student_id,checked_in_at,distance_meters,accuracy_meters) VALUES (?,?,?,?,?)',
    'ws',
    's',
    now,
    10,
    5,
  );
  // A live presentation the student hosts, which a classmate joined and answered.
  run(
    'INSERT INTO presentation_sessions(id,code,school_id,host_id,event_id,lesson_id,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
    'ps',
    'JOIN1',
    'one',
    's',
    event,
    'l1',
    'live',
    now,
    now,
  );
  run(
    'INSERT INTO presentation_members(session_id,user_id,display_name,joined_at,last_seen) VALUES (?,?,?,?,?)',
    'ps',
    'o',
    'Name o',
    now,
    0,
  );
  run(
    'INSERT INTO presentation_answers(session_id,user_id,slide_id,answer,earned,answered_at) VALUES (?,?,?,?,?,?)',
    'ps',
    'o',
    'slide',
    'A',
    1,
    now,
  );
  run('INSERT INTO member_presence(user_id,last_seen) VALUES (?,?)', 's', 0);
  return { raw, db };
}

/** Every row in any table whose member column still points at this user id. */
function rowsFor(raw: DatabaseSync, id: string) {
  const found: string[] = [];
  const tables = raw
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all() as { name: string }[];
  for (const { name } of tables) {
    const columns = (raw.prepare(`PRAGMA table_info(${name})`).all() as { name: string }[])
      .map((c) => c.name)
      .filter((c) =>
        ['student_id', 'user_id', 'owner_id', 'creator_id', 'host_id', 'id'].includes(c),
      );
    for (const column of columns) {
      if (column === 'id' && name !== 'users') continue;
      const count = raw.prepare(`SELECT COUNT(*) AS n FROM ${name} WHERE ${column}=?`).get(id) as {
        n: number;
      };
      if (count.n) found.push(`${name}.${column}`);
    }
  }
  return found;
}

test('export returns every record held about the member', async () => {
  const { raw, db } = fixture();
  const data = (await exportAccount(db, { uid: 'uid-s' })) as {
    account: { email: string; visibleToOtherSchools: boolean };
    records: Record<string, unknown[]>;
  };
  assert.equal(data.account.email, 's@private.test');
  assert.equal(data.account.visibleToOtherSchools, false);
  assert.equal(data.records.notes.length, 1);
  assert.equal(data.records.lesson_answers.length, 1);
  assert.equal(data.records.attendance_records.length, 1);
  assert.equal(data.records.binders.length, 2);
  // Another student's records never appear.
  assert.ok(!JSON.stringify(data).includes('o@private.test'));
  const stranger = await exportAccount(db, { uid: 'never-enrolled', email: 'x@private.test' });
  assert.deepEqual(Object.keys(stranger).sort(), ['account', 'exportedAt', 'note']);
  raw.close();
});

test('deleting a student erases every row that identifies them and nothing of others', async () => {
  const { raw, db } = fixture();
  assert.equal(await deleteAccountData(db, 'uid-s'), true);
  assert.deepEqual(rowsFor(raw, 's'), []);
  // The published binder stays in the shared library, detached from the student.
  const kept = raw.prepare('SELECT id,creator_id FROM binders').all() as {
    id: string;
    creator_id: string;
  }[];
  assert.deepEqual(
    kept.map((b) => b.id),
    ['published'],
  );
  assert.match(kept[0].creator_id, /^deleted:[0-9a-f-]{36}$/);
  // A classmate's ranked assignment and the instructor's test are untouched.
  assert.ok(raw.prepare("SELECT 1 FROM ranked_assignments WHERE student_id='o'").get());
  assert.ok(raw.prepare("SELECT 1 FROM ranked_tests WHERE id='rt'").get());
  // Erasure is idempotent: a retry after the sign-in account fails to delete is safe.
  assert.equal(await deleteAccountData(db, 'uid-s'), false);
  raw.close();
});

test('deleting an instructor anonymizes them but keeps their school community work', async () => {
  const { raw, db } = fixture();
  assert.equal(await deleteAccountData(db, 'uid-t'), true);
  const row = raw.prepare("SELECT email,display_name,firebase_uid FROM users WHERE id='t'").get();
  assert.deepEqual({ ...row }, { email: '', display_name: null, firebase_uid: 'deleted:t' });
  assert.ok(raw.prepare("SELECT 1 FROM departed_members WHERE user_id='t'").get());
  assert.ok(raw.prepare("SELECT 1 FROM ranked_tests WHERE instructor_id='t'").get());
  assert.ok(raw.prepare("SELECT 1 FROM attendance_workshops WHERE instructor_id='t'").get());
  assert.equal(await deleteAccountData(db, 'uid-t'), false);
  raw.close();
});

test('only students choose public visibility, and it starts off', async () => {
  const { raw, db } = fixture();
  const profile = (id: string, role: 'student' | 'instructor'): Profile => ({
    id,
    role,
    displayName: id,
    schoolId: 'one',
    schoolName: 'School-ONE',
    schoolCommunityId: null,
    schoolCommunityName: null,
    division: 'C',
  });
  assert.equal(await publicProfileFor(db, profile('s', 'student')), false);
  assert.deepEqual(await setPublicProfile(db, profile('s', 'student'), true), {
    publicProfile: true,
  });
  assert.equal(await publicProfileFor(db, profile('s', 'student')), true);
  await assert.rejects(setPublicProfile(db, profile('s', 'student'), 'yes'), { status: 400 });
  await assert.rejects(setPublicProfile(db, profile('t', 'instructor'), true), { status: 403 });
  raw.close();
});
