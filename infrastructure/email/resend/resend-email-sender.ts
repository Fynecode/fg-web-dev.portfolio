import { Resend } from "resend";

import type { CreateEmailOptions } from "resend";

import type { EmailSender } from
    "../../../application/email/ports/email-sender.js";

import type { EmailMessage } from
    "../../../application/email/types/email-message.type.js";

import { EmailSendFailedError } from
    "../../../application/email/errors/email-send-failed.error.js";


export class ResendEmailSender implements EmailSender {

    private readonly resend: Resend;


    constructor(apiKey: string) {

        if (!apiKey.trim()) {

            throw new Error("Resend API key is required.");

        }

        this.resend = new Resend(apiKey);

    }


    async send(message: EmailMessage): Promise<void> {

        const payload: CreateEmailOptions = {

            from: message.from,

            to: message.to,

            subject: message.subject,

            text: message.body,

            ...(message.html !== undefined && {
                html: message.html
            })

        };


        try {

            const response = await this.resend.emails.send(
                payload
            );


            if (response.error) {

                console.error("Resend rejected email", {

                    name: response.error.name,

                    message: response.error.message

                });


                throw new EmailSendFailedError(
                    "The email service could not process the request."
                );

            }

        } catch (error: unknown) {

            if (error instanceof EmailSendFailedError) {

                throw error;

            }


            console.error("Resend request failed", {

                errorName:
                    error instanceof Error
                        ? error.name
                        : "UnknownError"

            });


            throw new EmailSendFailedError(
                "The email service is currently unavailable."
            );

        }

    }

}