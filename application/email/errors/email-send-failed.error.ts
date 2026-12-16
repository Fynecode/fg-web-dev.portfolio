import { ApplicationError } from
    "../../shared/errors/application.error.js";

export class EmailSendFailedError extends ApplicationError {

    constructor(
        message = "Unable to send email."
    ) {
        super(message);
    }

}