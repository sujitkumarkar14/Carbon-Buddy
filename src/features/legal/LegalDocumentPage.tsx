import type { ReactNode } from 'react';

interface LegalDocumentPageProps {
  title: string;
  children: ReactNode;
}

export const LegalDocumentPage = ({ title, children }: LegalDocumentPageProps) => (
  <article className="prose prose-slate mx-auto max-w-3xl dark:prose-invert">
    <h1>{title}</h1>
    <p className="text-sm text-amber-700 dark:text-amber-300">
      This is a hackathon MVP policy and should be reviewed before production launch.
    </p>
    {children}
  </article>
);
