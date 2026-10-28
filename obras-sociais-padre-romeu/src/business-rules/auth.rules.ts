export type TokenPurpose = "INVITE" | "RESET";

export const TOKEN_TTL_HOURS: Record<TokenPurpose, number> = { INVITE: 48, RESET: 1 };

export function tokenExpiresAt(purpose: TokenPurpose, now: Date): Date {
    return new Date(now.getTime() + TOKEN_TTL_HOURS[purpose] * 60 * 60 * 1000);
}

export function isTokenUsable(token: { expiresAt: Date; usedAt: Date | null }, now: Date): boolean {
    return token.usedAt === null && token.expiresAt.getTime() > now.getTime();
}

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export type ValidationResult = { valid: true } | { valid: false; reason: string };

export function validateEmailFormat(email: string): ValidationResult {
    if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { valid: false, reason: "E-mail inválido." };
    }
    return { valid: true };
}

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;

export function exceedsPasswordLimit(password: string): boolean {
    return new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES;
}

export function validatePasswordStrength(password: string): ValidationResult {
    if (!password.trim()) return { valid: false, reason: "A senha não pode ficar em branco." };
    if (password.length < PASSWORD_MIN_LENGTH) {
        return { valid: false, reason: `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.` };
    }
    if (exceedsPasswordLimit(password)) {
        return { valid: false, reason: "A senha é longa demais (máximo de 72 bytes; acentos ocupam mais de um)." };
    }
    return { valid: true };
}

const SESSION_CLOCK_TOLERANCE_MS = 1000;

export function isSessionStale(issuedAt: Date, passwordChangedAt: Date | null): boolean {
    if (!passwordChangedAt) return false;
    return passwordChangedAt.getTime() - issuedAt.getTime() > SESSION_CLOCK_TOLERANCE_MS;
}

const LINK_COOLDOWN_MS = 2 * 60 * 1000;
const MAX_LINKS_PER_WINDOW = 5;
export const LINK_WINDOW_MS = 24 * 60 * 60 * 1000;

export function isLinkRequestAllowed(issuedInWindow: Date[], now: Date): boolean {
    if (issuedInWindow.length >= MAX_LINKS_PER_WINDOW) return false;
    const latest = Math.max(0, ...issuedInWindow.map((date) => date.getTime()));
    return now.getTime() - latest >= LINK_COOLDOWN_MS;
}