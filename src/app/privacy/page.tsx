import Link from 'next/link';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/seo';
import { Notes, PageHero } from '@/components/landing-page';
import '../legal.css';

export const metadata = pageMetadata('/privacy');

const contactEmail = 'akoizo.registration@gmail.com';
const effective = 'December 13, 2026';
const mail = (subject: string) => `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}`;

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="lx-legal-table">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {label}
  </a>
);

export default function PrivacyPage() {
  return (
    <main id="main" className="lx-page">
      <PageHero
        label="Privacy Policy"
        title="Your privacy, in plain words."
        lead={`Akoizo is free, non-commercial and built for students. This policy explains exactly what we collect, why, who can see it, and how to see or delete it. Effective ${effective}.`}
      />

      <Notes id="short" num={1} label="The short version">
        <div className="lx-legal">
          <ul className="lx-legal-short">
            <li>
              <strong>Akoizo is free and always will be.</strong> No ads, no paid tiers, no premium
              features. It is not a business and is not run to make money.
            </li>
            <li>
              <strong>We never sell, rent or trade your information</strong>, and we never use it
              for advertising or to build marketing profiles.
            </li>
            <li>
              We collect only what the study tools need: your email, your name, your school
              community and your study work.
            </li>
            <li>
              Your instructor can see your study work. Other schools and the public{' '}
              <strong>cannot see you at all unless you turn that on</strong>.
            </li>
            <li>
              You can download everything we hold about you, or delete your account, any time from
              Settings.
            </li>
          </ul>
        </div>
      </Notes>

      <Notes id="who" num={2} label="Who we are">
        <div className="lx-legal">
          <p>
            Akoizo (akoizo.app) is an independent, non-commercial learning project created and run
            by Umer Qureshi in Pembroke Pines, Florida, United States. For the purposes of data
            protection law, Akoizo is the <strong>controller</strong> of personal information
            collected directly through the site. When a school uses Akoizo for its team, Akoizo also
            processes student records <strong>on behalf of that school</strong> (see section 10).
          </p>
          <p>Akoizo is not affiliated with, endorsed by, or sponsored by Science Olympiad, Inc.</p>
          <p>
            Contact for any privacy question or request:{' '}
            <a href={mail('Privacy request')}>{contactEmail}</a>.
          </p>
        </div>
      </Notes>

      <Notes
        id="free"
        num={3}
        label="Free, non-commercial, as is"
        title="Not for sale. Not monetized."
      >
        <div className="lx-legal">
          <p>
            Akoizo is offered <strong>free of charge for anyone to use as is</strong>. It has no
            advertising, no sponsored content, no paid plans, and no features locked behind a
            payment. It does not sell, license, rent or share personal information for money or
            anything of value, and it does not &ldquo;sell&rdquo; or &ldquo;share&rdquo; personal
            information as those words are defined in the California Consumer Privacy Act. Akoizo
            will never be monetized through your data.
          </p>
          <p>
            People who want to help cover hosting costs may make a voluntary donation through PayPal
            on PayPal&rsquo;s own website. Donations are entirely optional, unlock nothing, and
            Akoizo never receives or stores card or bank details.
          </p>
          <p>
            Akoizo is provided <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong>,
            without warranties of any kind, express or implied, including fitness for a particular
            purpose and the accuracy of study content or AI feedback. Practice scores and AI
            feedback are study aids, not official results. Nothing in this section limits rights you
            have under data protection or consumer protection laws that cannot be waived.
          </p>
        </div>
      </Notes>

      <Notes id="collect" num={4} label="What we collect" title="Only what the study tools need.">
        <div className="lx-legal">
          <Table
            head={['Category', 'What it includes', 'Where it comes from']}
            rows={[
              [
                'Account',
                'Email address; full name; role (student or instructor); school community; division; a sign-in ID from Firebase. Your password is handled by Google Firebase and is never seen or stored by Akoizo. If you use “Sign in with Google”, Google shares your name and email with us.',
                'You, when you sign up',
              ],
              [
                'Study work',
                'Lesson progress and checkpoint answers (including unchecked drafts); practice and ranked test answers, scores and feedback; lab and presentation results; points; chosen events; team seats; assignments and due dates.',
                'You, as you study; your instructor, when assigning',
              ],
              [
                'Notes and uploads',
                'Notebooks, pages and images you paste into them; files and text you provide to build study binders, cheat sheets and courses; build-event videos you upload for grading.',
                'You',
              ],
              [
                'Attendance',
                'For a check-in, your device location is read once to calculate how far you are from the workshop. We keep only that distance and its accuracy, never your coordinates. Instructors provide the workshop venue and may search for its address.',
                'Your device, only when you press Check in',
              ],
              [
                'Activity',
                'The time you were last active, so your community can see who is online; enrollment-attempt counters used to stop password guessing (kept 15 minutes, stored as a one-way hash).',
                'Generated automatically',
              ],
              [
                'Technical',
                'Server request logs kept by our host (IP address, browser type, time); anonymous, cookie-free page-view statistics from Vercel Web Analytics.',
                'Your browser',
              ],
            ]}
          />
          <p>
            <strong>We do not collect</strong> dates of birth, home addresses, phone numbers,
            government ID numbers, biometric data, location history, health information, or payment
            details.
          </p>
        </div>
      </Notes>

      <Notes id="use" num={5} label="How we use it" title="To run the study tools. Nothing else.">
        <div className="lx-legal">
          <Table
            head={['Purpose', 'Information used', 'Legal basis (GDPR / UK GDPR)']}
            rows={[
              [
                'Provide your account, lessons, tests, notes, teams and assignments',
                'Account, study work, notes and uploads',
                'Performance of our terms with you (Art. 6(1)(b)); for school communities, the school’s instructions',
              ],
              [
                'Let your instructor and community support your learning',
                'Name, email (instructors only), study work, attendance',
                'Legitimate interests in educational support (Art. 6(1)(f)); the school’s instructions',
              ],
              [
                'Show you to other schools and on the public leaderboard',
                'First name, last initial, school community, division, ranked results',
                'Your consent, through the visibility switch in Settings (Art. 6(1)(a)). Off by default; withdraw any time.',
              ],
              [
                'AI tutoring, grading and study-material generation',
                'The question, answer, message or file being processed (never your name or email)',
                'Performance of our terms (Art. 6(1)(b)), only when you use an AI feature',
              ],
              [
                'Attendance check-in',
                'One location reading, discarded after the distance is calculated',
                'Legitimate interests (Art. 6(1)(f)), only when you press Check in',
              ],
              [
                'Keep Akoizo secure and prevent abuse',
                'Technical data, enrollment-attempt counters',
                'Legitimate interests (Art. 6(1)(f))',
              ],
              [
                'Comply with the law and respond to valid legal requests',
                'Whatever the request lawfully requires',
                'Legal obligation (Art. 6(1)(c))',
              ],
            ]}
          />
          <p>
            We do <strong>not</strong> use personal information for advertising, targeted ads,
            marketing, selling, data brokering, or building profiles for any non-educational
            purpose, and Akoizo does not use your work to train AI models. No decision that has a
            legal or similarly significant effect on you is made by automated means alone: AI
            grading is a study aid, and instructors can review and change ranked and rubric scores.
          </p>
        </div>
      </Notes>

      <Notes id="see" num={6} label="Who can see it">
        <div className="lx-legal">
          <ul>
            <li>
              <strong>Your instructors</strong> in your school community see your full name, email
              address, assignments, scores, submitted work, attendance and progress.
            </li>
            <li>
              <strong>Classmates</strong> in your own school community see your first name and last
              initial with your rank and points, your team seats, and your display name in live
              presentations you join.
            </li>
            <li>
              <strong>Other schools and the public</strong> see nothing about you unless you turn on{' '}
              <em>Show me to other schools</em> in Settings. When on, they see only your first name,
              last initial, school community, division and released ranked results. Never your
              email, full name, answers or notes.
            </li>
            <li>
              <strong>Nobody else</strong> sees your notes. Notebooks are private to you.
            </li>
            <li>
              <strong>Service providers</strong> process information only to run Akoizo for us
              (section 7).
            </li>
            <li>
              <strong>Legal requests:</strong> we disclose information only when required by law,
              and, where allowed, we tell the affected person and school first.
            </li>
            <li>
              If Akoizo is ever transferred to another non-profit or educational steward, this
              policy&rsquo;s promises go with the data, and you will be told in advance with the
              chance to delete your account.
            </li>
          </ul>
        </div>
      </Notes>

      <Notes id="providers" num={7} label="Service providers" title="Who helps us run Akoizo.">
        <div className="lx-legal">
          <Table
            head={['Provider', 'What they do', 'Information involved']}
            rows={[
              [
                'Vercel Inc. (US)',
                'Hosts the website and keeps short-lived request logs; cookie-free page-view statistics',
                'Technical data',
              ],
              [
                'Turso / ChiselStrike Inc.',
                'Database that stores accounts and study work',
                'Account, study work, notes, attendance',
              ],
              [
                'Google LLC (Firebase Authentication)',
                'Sign-in, password storage and password reset',
                'Email, password (hashed by Google), name if you use Google sign-in',
              ],
              [
                'Google LLC (Gemini API)',
                'AI tutor “Ako”, grading of written answers and build videos, generating binders, cheat sheets, courses and ranked tests',
                'Only the text, answers or files being processed. Akoizo never sends your name or email. Akoizo uses Gemini through a billed (paid) Google Cloud project, under terms in which Google does not use prompts or responses to improve its products and acts as a data processor. Uploaded videos are deleted from Google right after grading.',
              ],
              [
                'Geoapify GmbH (Germany)',
                'Address search when an instructor sets a workshop location',
                'The address text typed by the instructor',
              ],
              [
                'OpenStreetMap Foundation (UK)',
                'Map images on attendance pages; your browser loads them directly',
                'Your IP address and the map area viewed',
              ],
              [
                'PhET Interactive Simulations, University of Colorado Boulder (US)',
                'Science simulations embedded in some labs; your browser loads them directly',
                'Your IP address and browser data, under PhET’s own privacy policy',
              ],
              [
                'Wikimedia Foundation (US)',
                'Hosts many lesson figures; your browser loads them directly',
                'Your IP address',
              ],
              [
                'PayPal (only if you donate)',
                'Processes voluntary donations on PayPal’s website',
                'Whatever you give PayPal. Akoizo receives no payment details.',
              ],
            ]}
          />
          <p>
            Each provider may use information only to provide its service to Akoizo, under its own
            data protection terms. We do not allow any of them to use Akoizo users&rsquo;
            information for their own advertising.
          </p>
        </div>
      </Notes>

      <Notes id="ai" num={8} label="AI features">
        <div className="lx-legal">
          <p>
            Ako, the AI study buddy, and AI grading are powered by Google Gemini. AI can make
            mistakes: check important answers against your lessons, rules and instructor. Please{' '}
            <strong>do not type personal information</strong> (like your address, phone number or
            anything about your health) into Ako or into written answers. AI features run only when
            you use them, and Akoizo never sends your name, email or school to the AI service.
          </p>
        </div>
      </Notes>

      <Notes id="storage" num={9} label="Cookies and storage">
        <div className="lx-legal">
          <p>
            Akoizo does <strong>not</strong> use advertising cookies, tracking pixels, or cross-site
            trackers. It uses only storage that is strictly necessary or that remembers your own
            choices:
          </p>
          <Table
            head={['Storage', 'Purpose', 'Kept']}
            rows={[
              [
                'Firebase sign-in session (browser storage)',
                'Keeps you signed in',
                'Until you log out',
              ],
              [
                'akoizo-theme, akoizo-motion',
                'Light or dark theme and animation preference',
                'Until you clear site data',
              ],
              [
                'ako-preferences, ako-position, ako-talking-muted',
                'How and where Ako appears',
                'Until you clear site data',
              ],
            ]}
          />
          <p>
            Vercel Web Analytics counts page views without cookies and without identifying you.
            Because we do not track you across sites, browser &ldquo;Do Not Track&rdquo; and Global
            Privacy Control signals are honored automatically: there is nothing to opt out of.
          </p>
        </div>
      </Notes>

      <Notes
        id="students"
        num={10}
        label="Students, children and schools"
        title="Built for young learners."
      >
        <div className="lx-legal">
          <h3>How students join</h3>
          <p>
            Students can only join Akoizo through a school community, using a joining password from
            their instructor. Akoizo does not ask for age or date of birth, and it asks for no more
            information than the study tools need.
          </p>
          <h3>Children under 13 (COPPA)</h3>
          <p>
            Akoizo complies with the U.S. Children&rsquo;s Online Privacy Protection Act. For
            students under 13, Akoizo relies on the consent of the school, which authorizes
            collection solely for the educational use of the students and the school, and for no
            commercial purpose. Schools and instructors should give parents notice of the tools they
            use and obtain any parental consent their own policies require. A parent or guardian may
            at any time ask to review their child&rsquo;s information, have it deleted, or refuse
            further collection, by writing to{' '}
            <a href={mail('Parent request (COPPA)')}>{contactEmail}</a> or through the school. We
            will verify the request with the school before acting.
          </p>
          <h3>Student records (FERPA)</h3>
          <p>
            When a U.S. school or its instructors use Akoizo, student information in Akoizo may be
            part of the student&rsquo;s education records under the Family Educational Rights and
            Privacy Act. Akoizo then acts as a <strong>school official</strong> with a legitimate
            educational interest, under the school&rsquo;s direct control regarding use and
            maintenance of those records. Akoizo uses education records only to provide the service
            to the school, does not re-disclose them except as FERPA allows, and deletes them when
            the school asks. Parents and eligible students exercise FERPA rights to inspect, correct
            and control disclosure through their school, and Akoizo will help the school respond.
          </p>
          <h3>State student privacy laws</h3>
          <p>
            In line with California&rsquo;s Student Online Personal Information Protection Act
            (SOPIPA) and similar laws in other states (for example New York Education Law 2-d and
            Illinois SOPPA), Akoizo does not use student information for targeted advertising, does
            not build profiles of students for non-educational purposes, does not sell student
            information, maintains reasonable security, and deletes student information at the
            request of the school.
          </p>
          <h3>Privacy by default</h3>
          <p>
            Consistent with the UK Age Appropriate Design Code and GDPR Article 25, the most private
            settings are the defaults: students are hidden from other schools and the public until
            they choose otherwise, location is read only at the moment of check-in, and there is no
            profiling for advertising. If you are under the age of digital consent where you live
            (13 in the UK and the U.S.; between 13 and 16 in EU countries), ask a parent or guardian
            before turning on visibility to other schools.
          </p>
        </div>
      </Notes>

      <Notes id="retention" num={11} label="How long we keep it">
        <div className="lx-legal">
          <ul>
            <li>
              <strong>While you have an account</strong>, we keep your account and study work so
              your progress is there when you return.
            </li>
            <li>
              <strong>Leaving a community</strong> removes you from its roster and clears its
              assignments, but keeps your sign-in account and personal progress so you can rejoin.
              To erase them, delete your account.
            </li>
            <li>
              <strong>Deleting your account</strong> immediately and permanently deletes your
              sign-in account and every record tied to you from the live database. Study materials
              you published to the shared library stay, detached from you. Instructor accounts are
              anonymized instead, so assignments and tests they created remain usable by their
              students. Encrypted provider backups are overwritten on the provider&rsquo;s schedule.
            </li>
            <li>Enrollment-attempt counters expire after 15 minutes.</li>
            <li>Uploaded build videos are deleted from the AI service right after grading.</li>
            <li>
              A school can ask us to delete all of its students&rsquo; information at any time.
            </li>
          </ul>
        </div>
      </Notes>

      <Notes id="rights" num={12} label="Your rights" title="See it, fix it, take it, delete it.">
        <div className="lx-legal">
          <p>Wherever you live, you can:</p>
          <ul>
            <li>
              <strong>Access and take a copy</strong> of your information: Settings → Privacy &amp;
              your data → <em>Download my data</em> (a machine-readable JSON file).
            </li>
            <li>
              <strong>Correct</strong> it: change your name in Settings, or ask your instructor or
              us.
            </li>
            <li>
              <strong>Delete</strong> it: Settings → <em>Delete my account</em>, or email us.
            </li>
            <li>
              <strong>Withdraw consent</strong> to being visible to other schools at any time with
              the switch in Settings.
            </li>
            <li>
              <strong>Object to or restrict</strong> processing based on legitimate interests.
            </li>
            <li>
              <strong>Complain</strong> to a data protection authority, such as your local EU
              supervisory authority, the UK Information Commissioner&rsquo;s Office, or, for U.S.
              students, the U.S. Department of Education&rsquo;s Student Privacy Policy Office.
            </li>
          </ul>
          <p>
            If you can no longer sign in, or you are a parent, guardian or school, email{' '}
            <a href={mail('Privacy rights request')}>{contactEmail}</a>. We may need to confirm the
            request comes from the account holder, their parent or guardian, or their school. We
            answer within 30 days (or sooner where the law requires) and never treat anyone
            differently for using their rights.
          </p>
        </div>
      </Notes>

      <Notes id="security" num={13} label="Security">
        <div className="lx-legal">
          <ul>
            <li>
              All traffic is encrypted with HTTPS, enforced with HTTP Strict Transport Security.
            </li>
            <li>
              Passwords are handled by Google Firebase; Akoizo never sees them. School joining
              passwords are stored only as hashes.
            </li>
            <li>
              Every request is checked on the server for a valid, unrevoked sign-in and for the
              right role and school community before any record is read or changed.
            </li>
            <li>
              Inputs are size-limited and validated, notes are sanitized, sign-up and other
              sensitive actions are rate-limited, and service credentials stay on the server and are
              never written to logs.
            </li>
            <li>Dependencies are kept up to date and checked for known vulnerabilities.</li>
          </ul>
          <p>
            No system is perfectly secure. If a breach affects your information, we will notify you,
            your school and the relevant authorities as the law requires (within 72 hours to
            authorities under the GDPR).
          </p>
        </div>
      </Notes>

      <Notes id="transfers" num={14} label="International users">
        <div className="lx-legal">
          <p>
            Akoizo is run from the United States and its providers process information in the United
            States and other countries. When information about people in the European Economic Area,
            the UK or Switzerland is transferred, it is protected by the providers&rsquo; Standard
            Contractual Clauses or the EU-U.S. Data Privacy Framework (and its UK and Swiss
            extensions) where the provider is certified.
          </p>
          <h3>Regional notices</h3>
          <ul>
            <li>
              <strong>EU, EEA, UK and Switzerland (GDPR, UK GDPR, FADP):</strong> the rights in
              section 12 include access, rectification, erasure, restriction, portability, objection
              and withdrawal of consent, and the right to lodge a complaint.
            </li>
            <li>
              <strong>California (CCPA/CPRA) and other U.S. states</strong> with privacy laws
              (including Virginia, Colorado, Connecticut, Utah, Texas, Oregon and others): you may
              know, access, correct and delete your information. Akoizo does not sell or share
              personal information, does not use sensitive information beyond providing the service,
              and does not knowingly sell or share information of anyone under 16.
            </li>
            <li>
              <strong>Canada (PIPEDA):</strong> information is used only for the purposes in this
              policy, with your consent where required, and you may access and correct it.
            </li>
            <li>
              <strong>Brazil (LGPD), Australia (Privacy Act), India (DPDP Act)</strong> and other
              countries: the same rights apply. Information about children is processed only through
              their school community, with the school&rsquo;s authorization, and never for tracking,
              behavioural monitoring or targeted advertising.
            </li>
          </ul>
        </div>
      </Notes>

      <Notes id="changes" num={15} label="Changes and contact">
        <div className="lx-legal">
          <p>
            We will post any change to this policy on this page with a new effective date. If a
            change is significant, we will also tell you in the app before it takes effect. We will
            never apply a change that reduces your protections to information collected before it
            without your consent.
          </p>
          <p>
            Questions, requests or complaints: <a href={mail('Privacy question')}>{contactEmail}</a>
            . Learn more about <Link href="/mission#who-we-are">who runs Akoizo</Link> and the{' '}
            <Link href="/credits">sources and credits</Link> behind its content. Official guidance:{' '}
            {ext('https://studentprivacy.ed.gov/', 'U.S. Department of Education Student Privacy')},{' '}
            {ext(
              'https://www.ftc.gov/business-guidance/privacy-security/childrens-privacy',
              'FTC COPPA guidance',
            )}
            ,{' '}
            {ext(
              'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en',
              'EU data protection authorities',
            )}
            , {ext('https://ico.org.uk/', 'UK ICO')}.
          </p>
        </div>
      </Notes>
    </main>
  );
}
