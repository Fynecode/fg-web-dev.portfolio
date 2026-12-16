import { ResendEmailSender } from
    "../infrastructure/email/resend/resend-email-sender.js";

import { SendEnquiryUseCase } from
    "../application/enquiry/use-cases/send-enquiry.use-case.js";

import { EnquiryController } from
    "../presentation/http/controllers/enquiry/enquiry.controller.js";


export interface EnquiryCompositionConfig {

    resendApiKey: string;

    sender: string;

    recipient: string;

}


export function createEnquiryComposition(
    config: EnquiryCompositionConfig
) {

    const emailSender = new ResendEmailSender(
        config.resendApiKey
    );


    const sendEnquiryUseCase = new SendEnquiryUseCase(

        emailSender,

        {
            sender: config.sender,
            recipient: config.recipient
        }

    );


    const enquiryController = new EnquiryController(
        sendEnquiryUseCase
    );


    return {

        enquiryController

    };

}