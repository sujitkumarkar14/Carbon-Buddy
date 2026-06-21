import type { ReactNode } from 'react';

export const safeText = (value: string): string => value.replace(/[<>]/g, '');

export const SafeText = ({ children }: { children: string }): ReactNode => safeText(children);
