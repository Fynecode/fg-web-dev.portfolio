export class Email {
    private constructor(
        private readonly value: string
    ) {}

    static create(value: string): Email {
        const normalized = value.trim().toLowerCase();

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalized.length > 254 ||
            !emailRegex.test(normalized)
        ) {
            throw new Error("Invalid email address");
        }

        return new Email(normalized);
    }

    toString(): string {
        return this.value;
    }

    equals(other: Email): boolean {
        return this.value === other.value;
    }
}