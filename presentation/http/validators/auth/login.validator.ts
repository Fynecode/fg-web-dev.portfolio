
import { z } from "zod";


export const loginSchema = z.object({
    body: z.strictObject({
        email: z.string()
            .trim()
            .min(1, "Email is required.")
            .max(254)
            .email("Invalid email address."),

        password: z.string()
            .min(1, "Password is required.")
            .refine(
                password =>
                    Buffer.byteLength(password, "utf8") <= 72,
                "Password exceeds the maximum supported length."
            ),
    }),
});


export type LoginRequest = z.infer<typeof loginSchema>;