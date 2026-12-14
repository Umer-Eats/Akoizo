import type { ComponentProps, ReactNode } from 'react';
import { Friend } from './science-friends';

export function PageHeading({
  title,
  description,
  art,
  children,
  className = '',
}: {
  title: ReactNode;
  description?: ReactNode;
  art?: ComponentProps<typeof Friend>['kind'];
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
      {art && <Friend kind={art} />}
    </header>
  );
}
