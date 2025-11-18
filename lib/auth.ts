import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

/**
 * Gets the current user session on the server
 * @returns Session object with user and access token, or null if not authenticated
 */
export async function getSession() {
  return await getServerSession(authOptions);
}

/**
 * Gets the access token from the current session
 * @returns Access token string, or null if not available
 */
export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return (session?.accessToken as string) || null;
}

/**
 * Checks if user is authenticated
 * @returns True if user has a valid session
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();
  return !!session;
}

