
import { MongooseFeaturedProjectRepository } from
    "../infrastructure/persistence/mongoose/featured/mongoose-featured-project.repository.js";

import { CloudinaryMediaStorage } from
    "../infrastructure/media/cloudinary/cloudinary-media-storage.js";


// Application use cases
import { CreateFeaturedProjectUseCase } from
    "../application/featured/use-cases/create-featured-project.use-case.js";

import { UpdateFeaturedProjectUseCase } from
    "../application/featured/use-cases/update-featured-project.use-case.js";

import { UpdateFeaturedProjectMediaUseCase } from
    "../application/featured/use-cases/update-featured-project-media.use-case.js";

import { PublishFeaturedProjectUseCase } from
    "../application/featured/use-cases/publish-featured-project.use-case.js";

import { UnpublishFeaturedProjectUseCase } from
    "../application/featured/use-cases/unpublish-featured-project.use-case.js";

import { GetFeaturedProjectUseCase } from
    "../application/featured/use-cases/get-featured-project.use-case.js";

import { GetFeaturedProjectsUseCase } from
    "../application/featured/use-cases/get-featured-projects.use-case.js";

import { GetPublishedFeaturedProjectsUseCase } from
    "../application/featured/use-cases/get-published-featured-projects.use-case.js";

import { DeleteFeaturedProjectUseCase } from
    "../application/featured/use-cases/delete-featured-project.use-case.js";


// Presentation
import { FeaturedProjectController } from
    "../presentation/http/controllers/featured/featured-project.controller.js";


export function createFeaturedProjectComposition() {

    // 1. Infrastructure
    const repository =
        new MongooseFeaturedProjectRepository();

    const mediaStorage =
        new CloudinaryMediaStorage();


    // 2. Use cases
    const createUseCase =
        new CreateFeaturedProjectUseCase(repository);

    const updateUseCase =
        new UpdateFeaturedProjectUseCase(repository);

    const updateMediaUseCase =
        new UpdateFeaturedProjectMediaUseCase(
            repository,
            mediaStorage
        );

    const publishUseCase =
        new PublishFeaturedProjectUseCase(repository);

    const unpublishUseCase =
        new UnpublishFeaturedProjectUseCase(repository);

    const getUseCase =
        new GetFeaturedProjectUseCase(repository);

    const getProjectsUseCase =
        new GetFeaturedProjectsUseCase(repository);

    const getPublishedProjectsUseCase =
        new GetPublishedFeaturedProjectsUseCase(repository);

    const deleteUseCase =
        new DeleteFeaturedProjectUseCase(
            repository,
            mediaStorage
        );


    // 3. Controller
    const featuredProjectController =
        new FeaturedProjectController(
            createUseCase,
            updateUseCase,
            updateMediaUseCase,
            publishUseCase,
            unpublishUseCase,
            getUseCase,
            getProjectsUseCase,
            getPublishedProjectsUseCase,
            deleteUseCase
        );


    return {
        featuredProjectController
    };

}