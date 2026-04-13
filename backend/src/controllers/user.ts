import { db } from "../db";
import { users } from "../db/schema";
import { VerifiedSocialProfile } from "../lib/verify-id-token";

export async function upsertSocialUser(
    provider: 'google' | 'apple',
    profile: VerifiedSocialProfile,
) {
    const now = new Date();
    const [row] = await db
        .insert(users)
        .values({
            provider,
            providerSub: profile.sub,
            email: profile.email ?? null,
            emailVerified: profile.emailVerified,
            name: profile.name ?? null,
            photoUrl: profile.photoUrl ?? null,
            updatedAt: now,
        })
        .onConflictDoUpdate({
            target: [users.provider, users.providerSub],
            set: {
                updatedAt: now,
                ...(profile.email != null
                    ? {
                        email: profile.email,
                        emailVerified: profile.emailVerified,
                    }
                    : {}),
                ...(profile.name != null ? { name: profile.name } : {}),
                ...(profile.photoUrl != null
                    ? { photoUrl: profile.photoUrl }
                    : {}),
            },
        })
        .returning();

    if (!row) {
        throw new Error('Failed to upsert user');
    }
    return row;
}