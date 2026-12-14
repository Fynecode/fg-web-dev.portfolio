import type { RequestHandler } from "express";


const safeMethods = new Set([
    "GET",
    "HEAD",
    "OPTIONS"
]);


export function createTrustedOriginMiddleware(
    trustedOrigin: string
): RequestHandler {

    const allowedOrigin = new URL(trustedOrigin).origin;


    return (req, res, next) => {

        if (safeMethods.has(req.method)) {
            next();
            return;
        }


        const origin = req.get("Origin");


        if (origin !== allowedOrigin) {

            res.status(403).json({
                success: false,
                error: {
                    code: "UNTRUSTED_ORIGIN",
                    message: "Request origin is not allowed."
                }
            });

            return;

        }


        next();

    };

}