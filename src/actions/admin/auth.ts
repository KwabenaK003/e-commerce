'use server';

import { redirect } from 'next/navigation';
import { timingSafeEqual } from 'node:crypto';
import { createSupabaseServer } from '@/lib/supabase/server';
import { adminClient } from '@/lib/supabase/admin';
import { optionalEnv } from '@/lib/env';
import { withinLimit, TOO_MANY } from '@/lib/security/rate-limit';
import { clientIp } from '@/lib/security/request';
import type { ActionState, StaffRole } from '@/lib/types';

const STAFF_ROLES: StaffRole[] = ['owner', 'manager', 'support', 'fulfillment'];
const validEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

function secretMatches(value: string, configured: string): boolean {
  const a = Buffer.from(value);
  const b = Buffer.from(configured);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function staffSignIn(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  if (!email || !password) return { ok: false, error: 'Enter your email and password.' };

  const ip = await clientIp();
  if (!(await withinLimit('sign_in', email, ip))) return { ok: false, error: TOO_MANY };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: 'Wrong email or password.' };
  redirect('/admin');
}

/**
 * Creates an active staff account. This must stay protected by an operator-controlled
 * secret: exposing a role picker publicly would allow arbitrary admin escalation.
 */
export async function staffRegister(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const fullName = String(fd.get('full_name') ?? '').trim().slice(0, 100);
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  const role = String(fd.get('role') ?? '') as StaffRole;
  const secret = String(fd.get('registration_secret') ?? '');
  const configuredSecret = optionalEnv('ADMIN_SIGNUP_SECRET');

  if (!configuredSecret) return { error: 'Staff registration is not configured. Set ADMIN_SIGNUP_SECRET in the server environment first.' };
  if (!secretMatches(secret, configuredSecret)) return { error: 'The staff registration secret is incorrect.' };
  if (!fullName || !validEmail(email) || password.length < 12 || !STAFF_ROLES.includes(role)) {
    return { error: 'Enter a name, valid email, role, and a password of at least 12 characters.' };
  }
  const ip = await clientIp();
  if (!(await withinLimit('sign_up_ip', ip))) return { error: TOO_MANY };

  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) {
    if (/already|exists|registered/i.test(error?.message ?? '')) return { error: 'An account already exists for this email. Use a different email or manage this staff member from the admin panel.' };
    return { error: 'We could not create this staff account. Please try again.' };
  }
  const { error: staffError } = await adminClient().from('staff').insert({ user_id: data.user.id, role, full_name: fullName, is_active: true });
  if (staffError) return { error: 'The sign-in account was created, but staff access could not be assigned. Contact an owner.' };
  return { ok: true, message: `${fullName} was registered as ${role}. They can now sign in and set up two-factor authentication.` };
}

export async function staffSignOut(): Promise<void> {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
