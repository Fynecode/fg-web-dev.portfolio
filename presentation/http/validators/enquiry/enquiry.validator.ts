import { z } from "zod";


export const sendEnquirySchema = z.object({

    body: z.object({

        name: z.string()
            .trim()
            .min(1, "Name is required.")
            .max(100),

        email: z.string()
            .trim()
            .email("Invalid email address.")
            .max(254),

        message: z.string()
            .trim()
            .min(1, "Message is required.")
            .max(5000),

        bname: z.string()
            .trim()
            .max(200)
            .optional(),

        bactions: z.string()
            .trim()
            .max(1000)
            .optional(),

        package: z.string()
            .trim()
            .max(100)
            .optional()

    }).strict()

});


export type SendEnquiryRequest = z.infer<
    typeof sendEnquirySchema
>["body"];