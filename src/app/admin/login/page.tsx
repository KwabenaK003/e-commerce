import type { Metadata } from 'next';
import { ActionForm, SubmitButton } from '@/components/admin/forms';
import { Field, inputCls } from '@/components/admin/ui';
import { staffRegister, staffSignIn } from '@/actions/admin/auth';

export const metadata: Metadata = { title: 'Staff sign in', robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
      <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-2xl shadow-primary/10">
        <p className="mb-2 text-xs font-extrabold tracking-[.16em] text-primary uppercase">KKB_Official admin</p>
        <h1 className="mb-1 text-2xl font-extrabold tracking-tight">Staff sign in</h1>
        <p className="mb-6 text-sm leading-6 text-muted-foreground">Admin access only. You will be asked for a code from your authenticator app.</p>
        <ActionForm action={staffSignIn} className="space-y-3">
          <Field label="Email">
            <input name="email" type="email" required autoComplete="username" className={inputCls} />
          </Field>
          <Field label="Password">
            <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
          </Field>
          <SubmitButton className="w-full">Sign in</SubmitButton>
        </ActionForm>
        <details className="mt-6 border-t border-border pt-5">
          <summary className="cursor-pointer font-bold text-primary">Register a new staff admin</summary>
          <p className="mt-2 text-sm text-muted-foreground">For store owners only. You need the private staff registration secret configured for this site.</p>
          <ActionForm action={staffRegister} className="mt-4 space-y-3">
            <Field label="Full name">
              <input name="full_name" required autoComplete="name" className={inputCls} />
            </Field>
            <Field label="Email">
              <input name="email" type="email" required autoComplete="email" className={inputCls} />
            </Field>
            <Field label="Password" hint="At least 12 characters.">
              <input name="password" type="password" required minLength={12} autoComplete="new-password" className={inputCls} />
            </Field>
            <Field label="Staff role">
              <select name="role" defaultValue="manager" className={inputCls}>
                <option value="owner">Owner — full access</option>
                <option value="manager">Manager — store operations</option>
                <option value="support">Support — orders and returns</option>
                <option value="fulfillment">Fulfillment — fulfil orders</option>
              </select>
            </Field>
            <Field label="Staff registration secret">
              <input name="registration_secret" type="password" required autoComplete="off" className={inputCls} />
            </Field>
            <SubmitButton className="w-full">Register staff account</SubmitButton>
          </ActionForm>
        </details>
      </div>
    </main>
  );
}
