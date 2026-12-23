import { vi } from "vitest";

import type { EmailSender } from
    "../../application/email/ports/email-sender.js";


export function createEmailSenderMock() {

    return {

        send: vi.fn<EmailSender["send"]>()
            .mockResolvedValue(undefined)

    } satisfies EmailSender;

}