import type { EmailSender } from
    "../../email/ports/email-sender.js";

import type { EnquiryInput } from
    "../types/enquiry-input.type.js";


export interface EnquiryEmailConfig {

    sender: string;

    recipient: string;

}


export class SendEnquiryUseCase {

    constructor(

        private readonly emailSender: EmailSender,

        private readonly config: EnquiryEmailConfig

    ) {}


    async execute(input: EnquiryInput): Promise<void> {

        const body = [

            "New Fynecode Enquiry",

            "",

            `Name: ${input.name}`,

            `Email: ${input.email}`,

            `Business name: ${input.businessName || "Not provided"}`,

            `Business activity: ${input.businessActivity || "Not provided"}`,

            `Selected package: ${input.selectedPackage || "Not provided"}`,

            "",

            "Message:",

            input.message

        ].join("\n");


        await this.emailSender.send({

            from: this.config.sender,

            to: this.config.recipient,

            subject: "New Fynecode Enquiry",

            body

        });

    }

}