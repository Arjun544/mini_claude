import type { Request, Response } from 'express';
import { z } from 'zod';
import { config } from '../config/env';
import { signAccessToken } from '../lib/jwt';
import {
    verifyAppleIdToken,
    verifyGoogleIdToken,
} from '../lib/verify-id-token';
import { upsertSocialUser } from './user';

const idTokenBodySchema = z.object({
    idToken: z
        .string()
        .min(1),
});

export async function postGoogleAuth(req: Request, res: Response) {
    const parsed = idTokenBodySchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid request body' });
    }
    try {
        const profile = await verifyGoogleIdToken(
            parsed.data.idToken,
            config.googleClientIds,
        );
        const user = await upsertSocialUser('google', profile);
        const token = await signAccessToken(user.id);
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                photoUrl: user.photoUrl,
                emailVerified: user.emailVerified,
                provider: user.provider,
            },
        });
    } catch (e) {
        return res.status(401).json({ error: (e as Error).message });
    }
}

export async function postAppleAuth(req: Request, res: Response) {
    const parsed = idTokenBodySchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid request body' });
    }
    try {
        const profile = await verifyAppleIdToken(
            parsed.data.idToken,
            config.appleClientId,
        );
        const user = await upsertSocialUser('apple', profile);
        const token = await signAccessToken(user.id);
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                photoUrl: user.photoUrl,
                emailVerified: user.emailVerified,
                provider: user.provider,
            },
        });
    } catch (e) {
        return res.status(401).json({ error: (e as Error).message });
    }
}
