import type { ReactNode } from 'react';

export function PageHeading({
  title,
  description,
  children,
  className = '',
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Ignored: pages no longer show illustrations. */
  art?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`study-heading ${className}`}>
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </header>
  );
}
