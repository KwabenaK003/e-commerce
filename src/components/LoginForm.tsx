'use client';

import { useActionState, useEffect, useState } from 'react';
import { customerSignIn, customerSignUp } from '@/actions/auth';
import { Turnstile } from '@/components/Turnstile';
import { SubmitButton } from '@/components/SubmitButton';
import type { ActionState } from '@/lib/types';

export function LoginForm({ next, initialMode = 'signin' }: { next: string; initialMode?: 'signin' | 'signup' }) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [signInState, signInAction] = useActionState<ActionState, FormData>(customerSignIn, {});
  const [signUpState, signUpAction] = useActionState<ActionState, FormData>(customerSignUp, {});
  const state = mode === 'signin' ? signInState : signUpState;

  useEffect(() => { setMode(initialMode); }, [initialMode]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1" aria-label="Account action">
        <button type="button" onClick={() => setMode('signin')} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === 'signin' ? 'bg-white shadow-sm' : 'text-zinc-600'}`}>Sign in</button>
        <button type="button" onClick={() => setMode('signup')} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-white shadow-sm' : 'text-zinc-600'}`}>Create account</button>
      </div>

      {mode === 'signin' ? (
        <form action={signInAction} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          {state.error && <p role="alert" className="err">{state.error}</p>}
          <div><label htmlFor="email" className="label">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" required /></div>
          <div><label htmlFor="password" className="label">Password</label><input id="password" name="password" type="password" autoComplete="current-password" className="input" required /></div>
          <SubmitButton pendingText="Signing in...">Sign in</SubmitButton>
          <p className="text-center text-sm text-zinc-600">New to KKB_Official? <button type="button" onClick={() => setMode('signup')} className="font-semibold text-emerald-800 underline">Create an account</button></p>
        </form>
      ) : (
        <form action={signUpAction} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          {state.error && <p role="alert" className="err">{state.error}</p>}
          {state.message && <p role="status" className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">{state.message}</p>}
          <div><label htmlFor="full_name" className="label">Full name</label><input id="full_name" name="full_name" autoComplete="name" placeholder="Your full name" className="input" required maxLength={100} /></div>
          <div><label htmlFor="signup_email" className="label">Email address</label><input id="signup_email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" required /></div>
          <div><label htmlFor="signup_password" className="label">Password</label><input id="signup_password" name="password" type="password" autoComplete="new-password" minLength={8} className="input" required /><p className="mt-1 text-xs text-zinc-500">Use at least 8 characters.</p></div>
          <Turnstile />
          <SubmitButton pendingText="Creating account...">Create account</SubmitButton>
          <p className="text-center text-sm text-zinc-600">Already have an account? <button type="button" onClick={() => setMode('signin')} className="font-semibold text-emerald-800 underline">Sign in</button></p>
        </form>
      )}
    </div>
  );
}
