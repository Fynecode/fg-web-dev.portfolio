import mongoose, { Schema } from "mongoose";

import type {
    FeaturedProjectServiceType,
    FeaturedProjectStatus
} from "../../../../domain/featured/types/featured-project.types.js";

interface ImageAssetRecord {
    url: string;
    storageKey: string;
}

interface VideoAssetRecord {
    url: string;
    storageKey: string;
    thumbnail: ImageAssetRecord;
}

interface ProjectMediaRecord {
    image: ImageAssetRecord | null;
    video: VideoAssetRecord | null;
}

export interface FeaturedProjectRecord {
    title: string;
    description: string | null;
    link: string | null;
    serviceType: FeaturedProjectServiceType;
    status: FeaturedProjectStatus;
    media: ProjectMediaRecord;
    createdAt: Date;
    updatedAt: Date;
}

const imageAssetSchema = new Schema<ImageAssetRecord>(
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

const videoAssetSchema = new Schema<VideoAssetRecord>(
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

const projectMediaSchema = new Schema<ProjectMediaRecord>(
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