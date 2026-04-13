import dotenv from 'dotenv';
dotenv.config();

function requireEnv(key: string): string {
    const value = process.env[key];
    if (!value) throw new Error(`Missing required env variable: ${key}`);
    return value;
}

function parseGoogleClientIds(raw: string): string[] {
    return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export const config = {
    openaiApiKey: requireEnv('OPENAI_API_KEY'),
    port: Number(process.env.PORT) || 3000,
    model: process.env.MODEL || 'gpt-4o-mini',
    databaseUrl: requireEnv('DATABASE_URL'),
    jwtSecret: requireEnv('JWT_SECRET'),
    /** Comma-separated OAuth client IDs (Android / iOS / Web) whose `aud` is accepted for Google ID tokens */
    googleClientIds: (() => {
        const ids = parseGoogleClientIds(requireEnv('GOOGLE_CLIENT_ID'));
        if (!ids.length) {
            throw new Error(
                'GOOGLE_CLIENT_ID must contain at least one client ID',
            );
        }
        return ids;
    })(),
    appleClientId: requireEnv('APPLE_CLIENT_ID'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};