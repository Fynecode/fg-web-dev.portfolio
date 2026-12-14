import type { FilterQuery, Types } from "mongoose";

import { FeaturedProject } from
    "../../../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from
    "../../../../domain/featured/value-objects/project-media.value-object.js";

import type { FeaturedProjectRepository } from
    "../../../../domain/featured/repositories/featured-project.repository.js";

import type {
    FeaturedProjectId,
    FeaturedProjectFilters,
    NewFeaturedProjectData
} from "../../../../domain/featured/types/featured-project.types.js";

import { MongooseIdMapper } from
    "../shared/mongoose-id.mapper.js";

import { FeaturedProjectModel } from
    "./featured-project.model.js";

import type { FeaturedProjectRecord } from
    "./featured-project.model.js";


type FeaturedProjectDocument = FeaturedProjectRecord & {
    _id: Types.ObjectId;
};


function toDomain(
    document: FeaturedProjectDocument
): FeaturedProject {

    return FeaturedProject.create({
        ...MongooseIdMapper.toDomain(document),
        media: new ProjectMedia(document.media)
    });

}


export class MongooseFeaturedProjectRepository
    implements FeaturedProjectRepository {


    async create(
        data: NewFeaturedProjectData
    ): Promise<FeaturedProject> {

        const document = await FeaturedProjectModel.create({
            ...data,
            media: data.media.toObject()
        });

        return toDomain(document.toObject());

    }


    async update(
        project: FeaturedProject
    ): Promise<FeaturedProject | null> {

        const {
            id,
            createdAt,
            updatedAt,
            media,
            ...properties
        } = project.toObject();


        const document = await FeaturedProjectModel
            .findByIdAndUpdate(
                id,
                {
                    $set: {
                        ...properties,
                        media: media.toObject()
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            )
            .lean();


        return document
            ? toDomain(document)
            : null;

    }


    async findById(
        id: FeaturedProjectId
    ): Promise<FeaturedProject | null> {

        const document = await FeaturedProjectModel
            .findById(id)
            .lean();

        return document
            ? toDomain(document)
            : null;

    }


    async findAll(
        filters?: FeaturedProjectFilters
    ): Promise<FeaturedProject[]> {

        const query: FilterQuery<FeaturedProjectRecord> = {};

        if (filters?.status !== undefined) {
            query.status = filters.status;
        }

        if (filters?.serviceType !== undefined) {
            query.serviceType = filters.serviceType;
        }


        const documents = await FeaturedProjectModel
            .find(query)
            .sort({ createdAt: -1 })
            .lean();


        return documents.map(toDomain);

    }


    async deleteById(
        id: FeaturedProjectId
    ): Promise<boolean> {

        const result = await FeaturedProjectModel
            .findByIdAndDelete(id);

        return result !== null;

    }

}