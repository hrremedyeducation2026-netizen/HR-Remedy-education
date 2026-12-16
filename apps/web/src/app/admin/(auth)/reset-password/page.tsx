import Link from 'next/link';
import { ResetForm } from '@/components/admin/AuthForms';
import { Notice } from '@/components/admin/ui';
import { createUserSupabase } from '@/lib/supabase/server';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const db = await createUserSupabase();
  const user = db ? (await db.auth.getUser()).data.user : null;
  return (
    <>
      <h1 className="mt-2 font-serif text-2xl text-brand-950">{welcome ? 'Set your password' : 'Choose a new password'}</h1>
      <div className="mt-6">
        {user ? (
          <ResetForm />
        ) : (
          <Notice kind="warning" title="This link has expired">
            <Link href="/admin/forgot-password" className="underline">
              Request a new reset link
            </Link>
            .
          </Notice>
        )}
      </div>
    </>
  );
}
