import {
    describe,
    it,
    expect,
    beforeEach
} from "vitest";

import {
    SendEnquiryUseCase,
    type EnquiryEmailConfig
} from "../../../../application/enquiry/use-cases/send-enquiry.use-case.js";

import { createEnquiryInput } from
    "../../../fixtures/enquiry.fixture.js";

import { createEmailSenderMock } from
    "../../../helpers/email-sender.mock.js";


describe("SendEnquiryUseCase", () => {

    let emailSender: ReturnType<typeof createEmailSenderMock>;

    let useCase: SendEnquiryUseCase;

    const config: EnquiryEmailConfig = {

        sender: "website@example.com",

        recipient: "enquiries@example.com"

    };


    beforeEach(() => {

        emailSender = createEmailSenderMock();

        useCase = new SendEnquiryUseCase(
            emailSender,
            config
        );

    });


    describe("Email delivery", () => {

        it("should send an enquiry email", async () => {

            await useCase.execute(createEnquiryInput());

            expect(emailSender.send)
                .toHaveBeenCalledOnce();

        });


        it("should use the configured sender and recipient", async () => {

            await useCase.execute(createEnquiryInput());

            expect(emailSender.send)
                .toHaveBeenCalledWith(
                    expect.objectContaining({

                        from: config.sender,

                        to: config.recipient

                    })
                );

        });


        it("should use the expected email subject", async () => {

            await useCase.execute(createEnquiryInput());

            expect(emailSender.send)
                .toHaveBeenCalledWith(
                    expect.objectContaining({

                        subject: "New Fynecode Enquiry"

                    })
                );

        });


        it("should not use the customer's email as the sender", async () => {

            const input = createEnquiryInput();

            await useCase.execute(input);

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.from).toBe(config.sender);

            expect(email.from).not.toBe(input.email);

        });


        it("should resolve without returning delivery data", async () => {

            await expect(

                useCase.execute(createEnquiryInput())

            ).resolves.toBeUndefined();

        });

    });


    describe("Email formatting", () => {

        it("should include all supplied enquiry information", async () => {

            const input = createEnquiryInput();

            await useCase.execute(input);

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toContain(
                `Name: ${input.name}`
            );

            expect(email.body).toContain(
                `Email: ${input.email}`
            );

            expect(email.body).toContain(
                `Business name: ${input.businessName}`
            );

            expect(email.body).toContain(
                `Business activity: ${input.businessActivity}`
            );

            expect(email.body).toContain(
                `Selected package: ${input.selectedPackage}`
            );

            expect(email.body).toContain(input.message);

        });


        it("should format the complete email body correctly", async () => {

            await useCase.execute(createEnquiryInput());

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toBe([

                "New Fynecode Enquiry",

                "",

                "Name: Test Customer",

                "Email: customer@example.com",

                "Business name: Example Business CC",

                "Business activity: Accounting and bookkeeping",

                "Selected package: Business Growth",

                "",

                "Message:",

                "I would like a website for my business."

            ].join("\n"));

        });


        it("should preserve multiline customer messages", async () => {

            const message = [

                "Hello Fynecode,",

                "",

                "I need a business website.",

                "Please send me a quotation."

            ].join("\n");

            await useCase.execute(
                createEnquiryInput({ message })
            );

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toContain(message);

        });


        it("should send the enquiry as plain text", async () => {

            await useCase.execute(createEnquiryInput());

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email).not.toHaveProperty("html");

        });

    });


    describe("Optional enquiry information", () => {

        it("should support enquiries without business information", async () => {

            await useCase.execute({

                name: "Test Customer",

                email: "customer@example.com",

                message: "I need more information."

            });

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toContain(
                "Business name: Not provided"
            );

            expect(email.body).toContain(
                "Business activity: Not provided"
            );

            expect(email.body).toContain(
                "Selected package: Not provided"
            );

        });


        it("should handle empty optional fields", async () => {

            await useCase.execute(
                createEnquiryInput({

                    businessName: "",

                    businessActivity: "",

                    selectedPackage: ""

                })
            );

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toContain(
                "Business name: Not provided"
            );

            expect(email.body).toContain(
                "Business activity: Not provided"
            );

            expect(email.body).toContain(
                "Selected package: Not provided"
            );

        });


        it("should preserve supplied optional fields when others are missing", async () => {

            await useCase.execute({

                name: "Test Customer",

                email: "customer@example.com",

                message: "I need a website.",

                businessName: "Example Business CC"

            });

            const [email] = emailSender.send.mock.calls[0]!;

            expect(email.body).toContain(
                "Business name: Example Business CC"
            );

            expect(email.body).toContain(
                "Business activity: Not provided"
            );

            expect(email.body).toContain(
                "Selected package: Not provided"
            );

        });

    });


    describe("Dependency failures", () => {

        it("should propagate email delivery failures", async () => {

            const error = new Error("Email delivery failed");

            emailSender.send.mockRejectedValue(error);

            await expect(

                useCase.execute(createEnquiryInput())

            ).rejects.toBe(error);

        });


        it("should wait for email delivery before completing", async () => {

            let delivered = false;

            emailSender.send.mockImplementation(async () => {

                await Promise.resolve();

                delivered = true;

            });

            await useCase.execute(createEnquiryInput());

            expect(delivered).toBe(true);

        });


        it("should not automatically retry failed deliveries", async () => {

            emailSender.send.mockRejectedValue(
                new Error("Email delivery failed")
            );

            await expect(

                useCase.execute(createEnquiryInput())

            ).rejects.toThrow("Email delivery failed");

            expect(emailSender.send)
                .toHaveBeenCalledOnce();

        });

    });

});