import type { EnquiryInput } from
    "../../application/enquiry/types/enquiry-input.type.js";


export function createEnquiryInput(
    overrides: Partial<EnquiryInput> = {}
): EnquiryInput {

    return {

        name: "Test Customer",

        email: "customer@example.com",

        message: "I would like a website for my business.",

        businessName: "Example Business CC",

        businessActivity: "Accounting and bookkeeping",

        selectedPackage: "Business Growth",

        ...overrides

    };

}