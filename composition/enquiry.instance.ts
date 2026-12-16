import { createEnquiryComposition } from
    "./enquiry.composition.js";


const {

    RESEND_KEY,

    RESEND_EMAIL,

    FYNECODE_EMAIL

} = process.env;


if (!RESEND_KEY?.trim()) {

    throw new Error("RESEND_KEY is required.");

}


if (!RESEND_EMAIL?.trim()) {

    throw new Error("RESEND_EMAIL is required.");

}


if (!FYNECODE_EMAIL?.trim()) {

    throw new Error("FYNECODE_EMAIL is required.");

}


export const enquiryComposition =
    createEnquiryComposition({

        resendApiKey: RESEND_KEY,

        sender: RESEND_EMAIL,

        recipient: FYNECODE_EMAIL

});