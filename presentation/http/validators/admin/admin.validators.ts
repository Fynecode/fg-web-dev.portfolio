import { z } from "zod";


const passwordSchema = z.string()
    .min(1, "Password is required.")
    .refine(
        password => Buffer.byteLength(password, "utf8") <= 72,
        "Password exceeds the maximum supported length."
    );


export const updateAdminSchema = z.object({

    body: z.strictObject({
        name: z.string()
            .trim()
            .min(1, "Name is required.")
    })

});


export const changeEmailSchema = z.object({

    body: z.strictObject({
        email: z.string()
            .trim()
            .max(254)
            .email("Invalid email address."),

        currentPassword: passwordSchema
    })

});


export const changePasswordSchema = z.object({

    body: z.strictObject({
        currentPassword: passwordSchema,
        newPassword: passwordSchema
    })

});


// Request types
export type UpdateAdminRequest =
    z.infer<typeof updateAdminSchema>;

export type ChangeEmailRequest =
    z.infer<typeof changeEmailSchema>;

export type ChangePasswordRequest =
    z.infer<typeof changePasswordSchema>;