import { PageHeading } from './page-heading';
import type { ReactNode } from 'react';
// Shared introduction for public pages.
export function PageHero({
  label,
  title,
  lead,
  children,
}: {
  label: string;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="lx-wrap public-intro">
      <PageHeading
        title={title}
        description={lead}
        art={label.toLowerCase().includes('study') ? 'atom' : 'flower'}
      >
        {children && <div className="lx-actions">{children}</div>}
      </PageHeading>
    </div>
  );
}

// Shared content section for public pages.
export function Notes({
  id,
  num,
  label,
  title,
  lead,
  children,
}: {
  id: string;
  num: number;
  label: string;
  title?: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="study-section lx-wrap"
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-label={title ? undefined : label}
    >
      <span className="sr-only">
        {num} {label}
      </span>
      <div>
        {title && (
          <div className="lx-intro">
            <h2 id={`${id}-title`} className="lx-h2">
              {title}
            </h2>
            {lead && <div className="lx-lead">{lead}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
