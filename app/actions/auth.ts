'use server';

import { redirect } from 'next/navigation';
import { setAuthCookie, loginUser, registerUser } from '@/lib/auth';
import { loginSchema, registerSchema } from '@/lib/validations';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const result = loginSchema.safeParse({ email, password });

  if (!result.success) {
    return { error: result.error.flatten().fieldErrors };
  }

  try {
    const session = await loginUser(email, password);
    await setAuthCookie(session);
  } catch (error) {
    return { error: { general: [(error as Error).message] } };
  }

  // Called OUTSIDE the try/catch block
  redirect('/dashboard');
}

export async function registerAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const name = formData.get('name') as string;
  const role = formData.get('role') as string;

  const result = registerSchema.safeParse({ email, password, name, role });

  if (!result.success) {
    return { error: result.error.flatten().fieldErrors };
  }

  try {
    const user = await registerUser(email, password, name, role as any);
    const session = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    await setAuthCookie(session);
  } catch (error) {
    return { error: { general: [(error as Error).message] } };
  }

  // Called OUTSIDE the try/catch block
  redirect('/dashboard');
}

export async function logoutAction() {
  const { clearAuthCookie } = await import('@/lib/auth');
  await clearAuthCookie();
  redirect('/login');
}
