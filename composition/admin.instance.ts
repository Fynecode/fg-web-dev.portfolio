import { createAdminComposition } from
    "./admin.composition.js";

import { NODE_ENV } from
    "../config/config.js";


export const adminComposition =
    createAdminComposition({
        isProduction: NODE_ENV === "production"
    });