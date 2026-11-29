import type { FilterQuery } from "mongoose";

import { FeaturedProject } from "../../../../domain/featured/entities/featured-project.entity.js";

import type {
    FeaturedProjectRepository
} from "../../../../domain/featured/repositories/featured-project.repository.js";

import type {
    FeaturedProjectId,
    FeaturedProjectFilters
} from "../../../../domain/featured/types/featured-project.types.js";

import {
    FeaturedProjectModel
} from "./featured-project.model.js";

import {
    FeaturedProjectMapper
} from "./featured-project.mapper.js";

import type {
    FeaturedProjectRecord
} from "./featured-project.model.js";

export class MongooseFeaturedProjectRepository
    implements FeaturedProjectRepository {

    async create(project: FeaturedProject): Promise<void> {
        const persistenceData =
            FeaturedProjectMapper.toPersistence(project);

        await FeaturedProjectModel.create({
            _id: project.id,
            ...persistenceData
        });
    }

    async update(project: FeaturedProject): Promise<void> {
        const persistenceData =
            FeaturedProjectMapper.toPersistence(project);

        const result = await FeaturedProjectModel.findByIdAndUpdate(
            project.id,
            { $set: persistenceData },
            {
                new: true,
                runValidators: true,
                timestamps: false
            }
        );

        if (!result) {
            throw new Error(
                `Featured project ${project.id} could not be found.`
            );
        }
    }


    async findById(
        id: FeaturedProjectId
    ): Promise<FeaturedProject | null> {

        const document = await FeaturedProjectModel.findById(id).lean();

        if (!document) {
            return null;
        }

        return FeaturedProjectMapper.toDomain(document);
    }


    async findAll(
        filters?: FeaturedProjectFilters
    ): Promise<FeaturedProject[]> {

        const query: FilterQuery<FeaturedProjectRecord> = {};

        if (filters?.status) {
            query.status = filters.status;
        }

        if (filters?.serviceType) {
            query.serviceType = filters.serviceType;
        }

        const documents = await FeaturedProjectModel
            .find(query)
            .sort({ createdAt: -1 })
            .lean();

        return documents.map(document =>
            FeaturedProjectMapper.toDomain(document)
        );
    }


    async deleteById(
        id: FeaturedProjectId
    ): Promise<boolean> {

        const result = await FeaturedProjectModel.findByIdAndDelete(id);

        return result !== null;
    }
}