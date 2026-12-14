import { identityFor, memberFor, json, failure } from '@/lib/api';
import { getDb, initializeDatabase } from '@/lib/db';
import { AppError } from '@/lib/domain';
import { getAdminAuth } from '@/lib/firebase-admin';
import { limitEnrollment } from '@/lib/school-service';
import {
  deleteAccountData,
  exportAccount,
  publicProfileFor,
  setPublicProfile,
} from '@/lib/account-service';

/**
 * Privacy rights for the signed-in member.
 * GET            the member's privacy settings
 * GET ?export=1  download every record Akoizo holds about the member (JSON)
 * PATCH          { publicProfile: boolean } for students
 * DELETE         { confirmation: 'DELETE' } erases the member's data and sign-in account
 */
export async function GET(request: Request) {
  try {
    if (new URL(request.url).searchParams.get('export') === '1') {
      const identity = await identityFor(request);
      await initializeDatabase();
      const db = getDb();
      await limitEnrollment(db, `export:${identity.uid}`);
      const data = await exportAccount(db, { uid: identity.uid, email: identity.email });
      return new Response(JSON.stringify(data, null, 2), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="akoizo-my-data.json"',
          'Cache-Control': 'no-store',
        },
      });
    }
    const { db, profile } = await memberFor(request);
    return json({
      publicProfile: profile.role === 'student' ? await publicProfileFor(db, profile) : false,
    });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const { db, profile } = await memberFor(request, 'student');
    const body = await request.json();
    return json(await setPublicProfile(db, profile, body?.publicProfile));
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const identity = await identityFor(request);
    const body = await request.json().catch(() => null);
    if (body?.confirmation !== 'DELETE')
      throw new AppError(400, 'Type DELETE to confirm deleting your account.');
    await initializeDatabase();
    const db = getDb();
    await limitEnrollment(db, `delete:${identity.uid}`);
    await deleteAccountData(db, identity.uid);
    try {
      await getAdminAuth().deleteUser(identity.uid);
    } catch (error) {
      // Already gone is fine; anything else is retried by calling DELETE again.
      if ((error as { code?: unknown })?.code !== 'auth/user-not-found')
        throw new AppError(
          503,
          'Your records were deleted, but your sign-in account could not be removed. Please try again.',
        );
    }
    return json({ deleted: true });
  } catch (error) {
    return failure(error);
  }
}
