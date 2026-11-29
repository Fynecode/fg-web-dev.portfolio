// Use case imports
import { CreateFeaturedProjectUseCase } from "../../../application/featured/use-cases/create-featured-project.use-case.js";
import { UpdateFeaturedProjectUseCase } from "../../../application/featured/use-cases/update-featured-project.use-case.js";
import { UpdateFeaturedProjectMediaUseCase } from "../../../application/featured/use-cases/update-featured-project-media.use-case.js";
import { PublishFeaturedProjectUseCase } from "../../../application/featured/use-cases/publish-featured-project.use-case.js";
import { UnpublishFeaturedProjectUseCase } from "../../../application/featured/use-cases/unpublish-featured-project.use-case.js";
import { GetFeaturedProjectUseCase } from "../../../application/featured/use-cases/get-featured-project.use-case.js";
import { GetFeaturedProjectsUseCase } from "../../../application/featured/use-cases/get-featured-projects.use-case.js";
import { GetPublishedFeaturedProjectsUseCase } from "../../../application/featured/use-cases/get-published-featured-projects.use-case.js";
import { DeleteFeaturedProjectUseCase } from "../../../application/featured/use-cases/delete-featured-project.use-case.js";

// Infrastructure imports
import { MongooseFeaturedProjectRepository } from "../../../infrastracture/persistence/mongoose/featured/mongoose-featured-project.repository.js";
import { MongooseFeaturedProjectIdGenerator } from "../../../infrastracture/persistence/mongoose/featured/mongoose-featured-project-id-generator.js";
import { CloudinaryMediaStorage } from "../../../infrastracture/media/cloudinary/cloudinary-media-storage.js";

// Controller import
import { FeaturedProjectController } from "../../http/controllers/featured/featured-project.controller.js";


// Infrastructure instances
const repository = new MongooseFeaturedProjectRepository();
const idGenerator = new MongooseFeaturedProjectIdGenerator();
const mediaStorage = new CloudinaryMediaStorage();


// Use cases
const createUseCase = new CreateFeaturedProjectUseCase(
    repository,
    idGenerator
);

const updateUseCase = new UpdateFeaturedProjectUseCase(repository);

const updateMediaUseCase = new UpdateFeaturedProjectMediaUseCase(
    repository,
    mediaStorage
);

const publishUseCase = new PublishFeaturedProjectUseCase(repository);

const unpublishUseCase = new UnpublishFeaturedProjectUseCase(repository);

const getUseCase = new GetFeaturedProjectUseCase(repository);

const getProjectsUseCase = new GetFeaturedProjectsUseCase(repository);

const getPublishedProjectsUseCase =
    new GetPublishedFeaturedProjectsUseCase(repository);

const deleteUseCase = new DeleteFeaturedProjectUseCase(
    repository,
    mediaStorage
);


// Controller
export const controller = new FeaturedProjectController(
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