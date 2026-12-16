import type { EmailMessage } from
    "../types/email-message.type.js";

export interface EmailSender {

    send(message: EmailMessage): Promise<void>;

}