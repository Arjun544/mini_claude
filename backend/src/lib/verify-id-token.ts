import { createRemoteJWKSet, jwtVerify } from 'jose';

const googleJwks = createRemoteJWKSet(
    new URL('https://www.googleapis.com/oauth2/v3/certs'),
);
const googleIssuers = ['https://accounts.google.com', 'accounts.google.com'];

const appleJwks = createRemoteJWKSet(
    new URL('https://appleid.apple.com/auth/keys'),
);
const appleIssuer = 'https://appleid.apple.com';

export type VerifiedSocialProfile = {
    sub: string;
    name?: string;
    photoUrl?: string;
    email?: string;
    emailVerified: boolean;
};

function normalizeEmailVerified(value: unknown): boolean {
    return value === true || value === 'true';
}

function audienceMatches(
    aud: string | string[] | undefined,
    expected: string | string[],
): boolean {
    const expectedList = Array.isArray(expected) ? expected : [expected];
    if (aud == null) return false;
    const audList = Array.isArray(aud) ? aud : [aud];
    return audList.some((a) => expectedList.includes(a));
}

function formatAudForMessage(aud: string | string[] | undefined): string {
    if (aud == null) return '(missing)';
    return Array.isArray(aud) ? aud.join(', ') : aud;
}

export async function verifyGoogleIdToken(
    idToken: string,
    allowedAudiences: string[],
): Promise<VerifiedSocialProfile> {
    const { payload } = await jwtVerify(idToken, googleJwks, {
        issuer: googleIssuers,
    });
    if (!allowedAudiences.length) {
        throw new Error('No Google client IDs configured');
    }
    if (!audienceMatches(payload.aud, allowedAudiences)) {
        throw new Error(
            `Invalid Google token audience: id_token aud is "${formatAudForMessage(payload.aud)}"; ` +
                `GOOGLE_CLIENT_ID must include that exact OAuth 2.0 client ID (comma-separated if you use several).`,
        );
    }
    if (typeof payload.sub !== 'string' || !payload.sub) {
        throw new Error('Invalid Google token: missing sub');
    }
    const name =
        typeof payload.name === 'string' && payload.name.trim()
            ? payload.name.trim()
            : undefined;
    const photoUrl =
        typeof payload.picture === 'string' && payload.picture.trim()
            ? payload.picture.trim()
            : undefined;
    return {
        sub: payload.sub,
        name,
        photoUrl,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        emailVerified: normalizeEmailVerified(payload.email_verified),
    };
}

export async function verifyAppleIdToken(
    idToken: string,
    appleClientId: string,
): Promise<VerifiedSocialProfile> {
    const { payload } = await jwtVerify(idToken, appleJwks, {
        issuer: appleIssuer,
        audience: appleClientId,
    });
    if (typeof payload.sub !== 'string' || !payload.sub) {
        throw new Error('Invalid Apple token: missing sub');
    }
    return {
        sub: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        emailVerified: normalizeEmailVerified(payload.email_verified),
    };
}
