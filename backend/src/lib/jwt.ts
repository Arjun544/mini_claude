import { SignJWT } from 'jose';
import { config } from '../config/env';

export async function signAccessToken(userId: string): Promise<string> {
    const secret = new TextEncoder().encode(config.jwtSecret);
    return new SignJWT({ sub: userId })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(config.jwtExpiresIn)
        .sign(secret);
}
