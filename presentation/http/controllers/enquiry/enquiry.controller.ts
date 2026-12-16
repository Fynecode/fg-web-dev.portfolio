import type {
    Request,
    Response,
    NextFunction
} from "express";

import type { SendEnquiryUseCase } from
    "../../../../application/enquiry/use-cases/send-enquiry.use-case.js";

import type { EnquiryInput } from
    "../../../../application/enquiry/types/enquiry-input.type.js";

import type { SendEnquiryRequest } from
    "../../validators/enquiry/enquiry.validator.js";


export class EnquiryController {

    constructor(

        private readonly sendEnquiryUseCase: SendEnquiryUseCase

    ) {}


    send = async (
        _req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const { body } = res.locals.validated as {
                body: SendEnquiryRequest;
            };


            const input: EnquiryInput = {

                name: body.name,

                email: body.email,

                message: body.message

            };


            if (body.bname !== undefined) {

                input.businessName = body.bname;

            }


            if (body.bactions !== undefined) {

                input.businessActivity = body.bactions;

            }


            if (body.package !== undefined) {

                input.selectedPackage = body.package;

            }


            await this.sendEnquiryUseCase.execute(input);


            res.status(200).json({

                success: true,

                message: "Email sent successfully."

            });

        } catch (error: unknown) {

            next(error);

        }

    };

}