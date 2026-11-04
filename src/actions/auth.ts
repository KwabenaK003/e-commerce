'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import { withinLimit, TOO_MANY } from '@/lib/security/rate-limit';
import { verifyTurnstile, BOT_CHECK_FAILED } from '@/lib/security/turnstile';
import { clientIp } from '@/lib/security/request';
import { mergeGuestCartIntoUser } from '@/lib/cart';
import { absoluteUrl } from '@/config/site';
import type { ActionState } from '@/lib/types';

const emailFrom = (fd: FormData) => String(fd.get('email') ?? '').trim().toLowerCase();
const safeNext = (value: FormDataEntryValue | null) => {
  const next = String(value ?? '/account');
  return next.startsWith('/') && !next.startsWith('//') ? next : '/account';
};
const validEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

/** Customer sign-in uses the standard Supabase email/password flow. */
export async function customerSignIn(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = emailFrom(fd);
  const password = String(fd.get('password') ?? '');
  if (!validEmail(email) || !password) return { error: 'Enter your email address and password.' };
  const ip = await clientIp();
  if (!(await withinLimit('sign_in', email, ip))) return { error: TOO_MANY };
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: 'Wrong email or password.' };
  await mergeGuestCartIntoUser(data.user.id);
  redirect(safeNext(fd.get('next')));
}

/** Creates a customer account. The profiles trigger stores the provided name automatically. */
export async function customerSignUp(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const fullName = String(fd.get('full_name') ?? '').trim().slice(0, 100);
  const email = emailFrom(fd);
  const password = String(fd.get('password') ?? '');
  if (!fullName || !validEmail(email) || password.length < 8) {
    return { error: 'Enter your name, a valid email address, and a password of at least 8 characters.' };
  }
  const ip = await clientIp();
  if (!(await verifyTurnstile(String(fd.get('cf-turnstile-response') ?? '') || null, ip))) return { error: BOT_CHECK_FAILED };
  if (!(await withinLimit('sign_up_ip', ip))) return { error: TOO_MANY };

  const supabase = await createSupabaseServer();
  const next = safeNext(fd.get('next'));
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName }, emailRedirectTo: absoluteUrl(`/auth/callback?next=${encodeURIComponent(next)}`) },
  });
  if (error) {
    if (/already registered|already exists|already been registered/i.test(error.message)) return { error: 'An account already exists for this email. Please sign in.' };
    return { error: 'We could not create your account. Please try again shortly.' };
  }
  if (!data.user) return { error: 'We could not create your account. Please try again shortly.' };
  if (!data.session) return { ok: true, message: 'Account created. Check your email to confirm your address, then sign in.' };
  await mergeGuestCartIntoUser(data.user.id);
  redirect(next);
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect('/');
}
