import { InvalidPasswordError } from "../errors/invalid-password.error.js";

export const PASSWORD_POLICY = Object.freeze({
    MIN_LENGTH: 8,
    MAX_BYTES: 72,
});

export function validatePassword(password: string): void {

    if (Array.from(password).length < PASSWORD_POLICY.MIN_LENGTH) {
        throw new InvalidPasswordError(
            `Password must contain at least ${
                PASSWORD_POLICY.MIN_LENGTH
            } characters.`
        );
    }

    if (
        Buffer.byteLength(password, "utf8") >
        PASSWORD_POLICY.MAX_BYTES
    ) {
        throw new InvalidPasswordError(
            `Password must not exceed ${
                PASSWORD_POLICY.MAX_BYTES
            } bytes.`
        );
    }
}