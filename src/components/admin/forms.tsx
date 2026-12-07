'use client';

import { useActionState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import type { ActionState } from '@/lib/types';

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function SubmitButton({ children, className, variant = 'primary' }: { children: ReactNode; className?: string; variant?: 'primary' | 'secondary' | 'danger' }) {
  const { pending } = useFormStatus();
  const styles = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/85',
    secondary: 'border border-border bg-card text-foreground hover:bg-secondary',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }[variant];
  return (
    <button type="submit" disabled={pending} className={`rounded-md px-3 py-2 text-sm font-medium disabled:opacity-60 ${styles} ${className ?? ''}`}>
      {pending ? 'Working...' : children}
    </button>
  );
}

/** A form bound to a server action that shows its success or error message. */
export function ActionForm({ action, children, className }: { action: Action; children: ReactNode; className?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error ? (
        <p role="alert" className="mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      ) : state.message ? (
        <p role="status" className="mt-2 rounded-xl bg-lime-100 px-3 py-2 text-sm text-lime-900">{state.message}</p>
      ) : null}
    </form>
  );
}
