'use client';
import { useState } from 'react';
import { BookOpen, ClipboardCheck, FlaskConical, PencilLine, Check } from 'lucide-react';
import { InverseSquare, useLoop } from './landing-clips';

// A moving copy of the real Astronomy lessons page. Text comes from the live lesson.
const outline = [
  'Event reasoning, references, and study strategy',
  'Observational astronomy and the electromagnetic spectrum',
  'Stellar properties, fusion, and the H–R diagram',
  'Cloud collapse and mass dependent stellar evolution',
  'Supernovae, white dwarfs, neutron stars, and black holes',
];
const topics = [
  'A scientific response',
  'Organizing references',
  'Dimensional reasoning',
  'Independent checks',
  'Working as a team',
  'Practice that builds transfer',
];
const stages = [
  { id: 'learn', label: 'Learn', note: '6 topics', Icon: BookOpen, from: 0 },
  { id: 'practice', label: 'Practice', note: '3 activities', Icon: PencilLine, from: 14 },
  { id: 'labs', label: 'Labs', note: '2 labs', Icon: FlaskConical, from: 22 },
  { id: 'checkpoint', label: 'Checkpoint', note: '7 questions', Icon: ClipboardCheck, from: 30 },
] as const;
const STEPS = 42;
const checkAnswers = [1, 1, 1, 0, 1, 1, 1];

export function LessonReel() {
  const [ref, auto] = useLoop(STEPS, 650);
  const [picked, setPicked] = useState<number | null>(null);
  const step = picked ?? auto;
  const stage = stages.reduce((s, x, i) => (step >= x.from ? i : s), 0);
  const local = step - stages[stage].from;
  const span = (stages[stage + 1]?.from ?? STEPS) - stages[stage].from;
  const topic = stage === 0 ? Math.min(Math.floor(local / 2.4), 5) : 5;
  const done = step >= 39;
  const answered = stage === 3 ? Math.max(0, Math.min(7, local - 1)) : stage > 3 ? 7 : 0;
  return (
    <div ref={ref} className="reel" aria-label="The Astronomy lessons page, playing on its own">
      <div className="reel-head">
        <p className="reel-crumbs">
          My events <i>/</i> Purple timeslot <i>/</i> <b>Astronomy</b>
        </p>
        <div className="reel-event">
          <strong>Astronomy</strong>
          <span>Division C</span>
        </div>
      </div>
      <div className="reel-tabs" aria-hidden="true">
        {[
          'Lessons',
          'Presentation',
          'Practice Tests',
          'Ranked Tests',
          'Notes / Binder Generator',
          'Rules',
        ].map((t, i) => (
          <span key={t} data-on={i === 0 ? '' : undefined}>
            {t}
          </span>
        ))}
      </div>
      <div className="reel-body">
        <aside className="reel-outline" aria-hidden="true">
          <b>{done ? 1 : 0} of 8 lessons complete</b>
          <span className="reel-meter">
            <i style={{ width: done ? '12.5%' : '0%' }} />
          </span>
          {outline.map((name, i) => (
            <span key={name} className="reel-lesson" data-on={i === 0 ? '' : undefined}>
              <em data-done={i === 0 && done ? '' : undefined}>
                {i === 0 && done ? <Check size={12} /> : i + 1}
              </em>
              <span>
                {name}
                <small>{i === 0 && done ? '1 of 1 done' : '0 of 1 done'}</small>
              </span>
            </span>
          ))}
        </aside>
        <div className="reel-main">
          <p className="reel-unit">Unit 1, 6 topics, about 55 minutes</p>
          <h3>Event reasoning, references, and study strategy</h3>
          <div className="reel-big">
            <small>Big idea</small>
            Good astronomy answers distinguish observations, intrinsic properties, and the model
            connecting them.
          </div>
          <div className="reel-stages" role="tablist" aria-label="Lesson stages">
            {stages.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={i === stage}
                data-done={i < stage || done ? '' : undefined}
                onClick={() => setPicked(s.from + (s.id === 'checkpoint' ? 8 : 4))}
              >
                <span className="reel-bar">
                  <i
                    style={{
                      width:
                        i < stage || done
                          ? '100%'
                          : i === stage
                            ? `${(local / span) * 100}%`
                            : '0%',
                    }}
                  />
                </span>
                <s.Icon size={17} />
                <span>
                  {s.label}
                  <small>{i < stage || done ? 'Complete' : s.note}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="reel-stage" key={stage}>
            {stage === 0 && (
              <div className="reel-learn">
                <div className="reel-read">
                  <div
                    className="reel-scroll"
                    style={{ transform: `translateY(-${topic * 54}px)` }}
                  >
                    <h4>
                      <em>01</em> A scientific response
                    </h4>
                    <p>
                      Astronomy questions can ask for object recognition, a physical mechanism, a
                      diagram interpretation, or a calculation.
                    </p>
                    <div className="reel-apply">
                      <small>Apply it</small>
                      Identify the requested output before using a familiar equation.
                    </div>
                    <h4>
                      <em>04</em> Use limiting cases and scale checks.
                    </h4>
                    <p>
                      Doubling distance should reduce <u>flux</u> to one quarter; doubling radius at
                      fixed temperature should increase <u>luminosity</u> by four.
                    </p>
                    <div className="reel-figure">
                      <small>Inspect the reference figure</small>
                      Why flux falls with the square of distance
                      <InverseSquare r={1 + (topic % 3)} />
                    </div>
                  </div>
                </div>
                <nav className="reel-rail" aria-hidden="true">
                  <small>In this lesson</small>
                  {topics.map((t, i) => (
                    <span key={t} data-on={i === topic ? '' : undefined}>
                      <em>0{i + 1}</em>
                      {t}
                    </span>
                  ))}
                </nav>
              </div>
            )}
            {stage === 1 && (
              <div className="reel-practice">
                <small>Active recall, first try counts</small>
                <h4>Recall it before you test it</h4>
                <div className="reel-card" data-flip={local >= 3 ? '' : undefined}>
                  <div>
                    <small>Classify the evidence</small>
                    Is apparent brightness a property of the source, or of what we measure here?
                  </div>
                  <div>
                    <small>Answer</small>
                    What we measure here. It depends on distance, so it is not intrinsic.
                  </div>
                </div>
                <p className="reel-count">
                  {Math.min(3, Math.max(0, local - 3))} of 3 activities tried
                </p>
              </div>
            )}
            {stage === 2 && (
              <div className="reel-labs">
                <small>2 labs for this lesson</small>
                <h4>Inverse square flux bench</h4>
                <InverseSquare r={1 + Math.min(2, local / 3)} slider />
              </div>
            )}
            {stage === 3 && (
              <div className="reel-check">
                <small>Checkpoint, check as you go</small>
                <h4>Show what you learned</h4>
                <p className="reel-score">
                  {checkAnswers.slice(0, answered).filter(Boolean).length}
                  <span>/7</span>
                </p>
                <div className="reel-bubbles">
                  {checkAnswers.map((ok, i) => (
                    <i key={i} data-state={i < answered ? (ok ? 'right' : 'wrong') : undefined}>
                      {i + 1}
                    </i>
                  ))}
                </div>
                <p className="reel-done" data-on={done ? '' : undefined}>
                  <Check size={16} /> Lesson complete. Unit 2 is unlocked.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      {picked !== null && (
        <button className="reel-resume" onClick={() => setPicked(null)}>
          Play again
        </button>
      )}
    </div>
  );
}
