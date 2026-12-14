
import multer from "multer";

import { InvalidMediaUpdateError } from
    "../../../application/featured/errors/invalid-media-update.error.js";


const MAX_FILE_SIZE = 15 * 1024 * 1024;


const allowedImageTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp"
]);

const allowedVideoTypes = new Set([
    "video/mp4",
    "video/webm",
    "video/quicktime"
]);


const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 3,
        fields: 2,
        parts: 5,
        fieldSize: 1024
    },

    fileFilter: (_req, file, callback) => {

        const isImageField =
            file.fieldname === "image" ||
            file.fieldname === "thumbnail";

        const isVideoField =
            file.fieldname === "video";


        if (
            isImageField &&
            allowedImageTypes.has(file.mimetype)
        ) {
            callback(null, true);
            return;
        }


        if (
            isVideoField &&
            allowedVideoTypes.has(file.mimetype)
        ) {
            callback(null, true);
            return;
        }


        callback(
            new InvalidMediaUpdateError(
                `Unsupported file type for ${file.fieldname}.`
            )
        );

    }

});


export const projectMediaUpload = upload.fields([
    {
        name: "image",
        maxCount: 1
    },
    {
        name: "video",
        maxCount: 1
    },
    {
        name: "thumbnail",
        maxCount: 1
    }
]);
