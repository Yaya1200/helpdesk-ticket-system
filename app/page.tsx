import { redirect } from 'next/navigation';
import { getAuthSession } from '@/lib/auth';
export default async function Page() {
  const session = await getAuthSession();

  if (session) {
    redirect('/dashboard');
  } else {
    redirect('/login');
  }
}
