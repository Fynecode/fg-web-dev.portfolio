import { Types } from "mongoose";

import { FeaturedProject } from "../../../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from "../../../../domain/featured/value-objects/project-media.value-object.js";

import type { FeaturedProjectProps } from "../../../../domain/featured/types/featured-project.types.js";

import type {
    FeaturedProjectRecord
} from "./featured-project.model.js";


export class FeaturedProjectMapper {

    static toDomain(
        document: {
            _id: Types.ObjectId;
        } & FeaturedProjectRecord
    ): FeaturedProject {

        const props: FeaturedProjectProps = {
            id: document._id.toString(),

            title: document.title,
            description: document.description,
            link: document.link,

            serviceType: document.serviceType,
            status: document.status,

            media: new ProjectMedia({
                image: document.media?.image
                    ? {
                        url: document.media.image.url,
                        storageKey: document.media.image.storageKey
                    }
                    : null,

                video: document.media?.video
                    ? {
                        url: document.media.video.url,
                        storageKey: document.media.video.storageKey,
                        thumbnail: {
                            url: document.media.video.thumbnail.url,
                            storageKey: document.media.video.thumbnail.storageKey
                        }
                    }
                    : null
            }),

            createdAt: document.createdAt,
            updatedAt: document.updatedAt
        };

        return new FeaturedProject(props);
    }


    static toPersistence(
        project: FeaturedProject
    ): FeaturedProjectRecord {

        return {
            title: project.title,
            description: project.description,
            link: project.link,

            serviceType: project.serviceType,
            status: project.status,

            media: project.media.toObject(),

            createdAt: project.createdAt,
            updatedAt: project.updatedAt
        };
    }
}