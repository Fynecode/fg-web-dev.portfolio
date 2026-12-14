import mongoose, { Schema } from "mongoose";

import type { FeaturedProjectProps } from
    "../../../../domain/featured/types/featured-project.types.js";

import type {
    ImageAssetProps,
    VideoAssetProps,
    ProjectMediaProps
} from "../../../../domain/featured/value-objects/project-media.value-object.js";

export type FeaturedProjectRecord = Omit<
    FeaturedProjectProps,
    "id" | "media"
> & {
    media: ProjectMediaProps;
};

const imageAssetSchema = new Schema<ImageAssetProps>(
    {
        url: {
            type: String,
            required: true,
            trim: true
        },
        storageKey: {
            type: String,
            required: true,
            trim: true
        }
    },
    { _id: false }
);

const videoAssetSchema = new Schema<VideoAssetProps>(
    {
        url: {
            type: String,
            required: true,
            trim: true
        },
        storageKey: {
            type: String,
            required: true,
            trim: true
        },
        thumbnail: {
            type: imageAssetSchema,
            required: true
        }
    },
    { _id: false }
);

const projectMediaSchema = new Schema<ProjectMediaProps>(
    {
        image: {
            type: imageAssetSchema,
            default: null
        },
        video: {
            type: videoAssetSchema,
            default: null
        }
    },
    { _id: false }
);

const featuredProjectSchema = new Schema<FeaturedProjectRecord>(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: null
        },

        link: {
            type: String,
            default: null,
            trim: true
        },

        serviceType: {
            type: String,
            enum: [
                "business_website",
                "internal_tool",
                "automated_workflow"
            ],
            default: "business_website",
            required: true
        },

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
            required: true
        },

        media: {
            type: projectMediaSchema,
            default: () => ({
                image: null,
                video: null
            })
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

export const FeaturedProjectModel = mongoose.model<FeaturedProjectRecord>(
    "FeaturedProject",
    featuredProjectSchema
);