
import type {
    Request,
    Response,
    NextFunction,
    RequestHandler
} from "express";

import type { FeaturedProject } from "../../../../domain/featured/entities/featured-project.entity.js";

import type { CreateFeaturedProjectUseCase } from "../../../../application/featured/use-cases/create-featured-project.use-case.js";
import type { UpdateFeaturedProjectUseCase } from "../../../../application/featured/use-cases/update-featured-project.use-case.js";
import type { UpdateFeaturedProjectMediaUseCase } from "../../../../application/featured/use-cases/update-featured-project-media.use-case.js";
import type { PublishFeaturedProjectUseCase } from "../../../../application/featured/use-cases/publish-featured-project.use-case.js";
import type { UnpublishFeaturedProjectUseCase } from "../../../../application/featured/use-cases/unpublish-featured-project.use-case.js";
import type { GetFeaturedProjectUseCase } from "../../../../application/featured/use-cases/get-featured-project.use-case.js";
import type { GetFeaturedProjectsUseCase } from "../../../../application/featured/use-cases/get-featured-projects.use-case.js";
import type { GetPublishedFeaturedProjectsUseCase } from "../../../../application/featured/use-cases/get-published-featured-projects.use-case.js";
import type { DeleteFeaturedProjectUseCase } from "../../../../application/featured/use-cases/delete-featured-project.use-case.js";

import type { MediaFile } from "../../../../application/featured/ports/media/media-storage.types.js";
import type { UpdateFeaturedProjectMediaInput } from "../../../../application/featured/use-cases/update-featured-project-media.use-case.js";
import { GetPublishedFeaturedProjectsRequest } from "../../validators/featured/featured-project.validators.js";


type ValidatedRequest<T> = T;

interface ProjectParams {
    params: {
        id: string;
    };
}

interface CreateProjectRequest {
    body: Parameters<CreateFeaturedProjectUseCase["execute"]>[0];
}

interface UpdateProjectRequest {
    params: {
        id: string;
    };
    body: Parameters<UpdateFeaturedProjectUseCase["execute"]>[1];
}

interface ProjectFiltersRequest {
    query: Parameters<GetFeaturedProjectsUseCase["execute"]>[0];
}



export class FeaturedProjectController {

    constructor(
        private readonly createFeaturedProject: CreateFeaturedProjectUseCase,
        private readonly updateFeaturedProject: UpdateFeaturedProjectUseCase,
        private readonly updateFeaturedProjectMedia: UpdateFeaturedProjectMediaUseCase,
        private readonly publishFeaturedProject: PublishFeaturedProjectUseCase,
        private readonly unpublishFeaturedProject: UnpublishFeaturedProjectUseCase,
        private readonly getFeaturedProject: GetFeaturedProjectUseCase,
        private readonly getFeaturedProjects: GetFeaturedProjectsUseCase,
        private readonly getPublishedFeaturedProjects: GetPublishedFeaturedProjectsUseCase,
        private readonly deleteFeaturedProject: DeleteFeaturedProjectUseCase
    ) {}


    private getValidated<T>(res: Response): ValidatedRequest<T> {
        return res.locals.validated as ValidatedRequest<T>;
    }


    private toResponse(project: FeaturedProject) {
        const image = project.media.image;
        const video = project.media.video;

        return {
            id: project.id,
            title: project.title,
            description: project.description,
            link: project.link,
            serviceType: project.serviceType,
            status: project.status,

            media: {
                image: image
                    ? { url: image.url }
                    : null,

                video: video
                    ? {
                        url: video.url,
                        thumbnail: {
                            url: video.thumbnail.url
                        }
                    }
                    : null
            },

            createdAt: project.createdAt,
            updatedAt: project.updatedAt
        };
    }


    create: RequestHandler = async (req, res) => {
        const { body } = this.getValidated<CreateProjectRequest>(res);

        const project = await this.createFeaturedProject.execute(body);

        res.status(201).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    update: RequestHandler = async (req, res) => {
        const { params, body } = this.getValidated<UpdateProjectRequest>(res);

        const project = await this.updateFeaturedProject.execute(
            params.id,
            body
        );

        res.status(200).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    updateMedia: RequestHandler = async (req, res) => {
        const { params } = this.getValidated<ProjectParams>(res);

        const files = req.files as
            | Record<string, Express.Multer.File[]>
            | undefined;

        const input: UpdateFeaturedProjectMediaInput = {};

        const image = files?.image?.[0];
        const video = files?.video?.[0];
        const thumbnail = files?.thumbnail?.[0];

        if (image) {
            input.image = this.toMediaFile(image);
        } else if (req.body.removeImage === "true") {
            input.image = null;
        }

        if (video) {
            input.video = this.toMediaFile(video);
        } else if (req.body.removeVideo === "true") {
            input.video = null;
        }

        if (thumbnail) {
            input.thumbnail = this.toMediaFile(thumbnail);
        }

        const project = await this.updateFeaturedProjectMedia.execute(
            params.id,
            input
        );

        res.status(200).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    publish: RequestHandler = async (req, res) => {
        const { params } = this.getValidated<ProjectParams>(res);

        const project = await this.publishFeaturedProject.execute(params.id);

        res.status(200).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    unpublish: RequestHandler = async (req, res) => {
        const { params } = this.getValidated<ProjectParams>(res);

        const project = await this.unpublishFeaturedProject.execute(params.id);

        res.status(200).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    getById: RequestHandler = async (req, res) => {
        const { params } = this.getValidated<ProjectParams>(res);

        const project = await this.getFeaturedProject.execute(params.id);

        res.status(200).json({
            success: true,
            data: this.toResponse(project)
        });
    };


    getAll: RequestHandler = async (req, res) => {
        const { query } = this.getValidated<ProjectFiltersRequest>(res);

        const projects = await this.getFeaturedProjects.execute(query);

        res.status(200).json({
            success: true,
            data: projects.map(project => this.toResponse(project))
        });
    };


    
    getPublished: RequestHandler = async (_req, res) => {

        const { params } =
            this.getValidated<GetPublishedFeaturedProjectsRequest>(
                res
            );


        const projects =
            await this.getPublishedFeaturedProjects.execute(
                params.serviceType
            );


        res.status(200).json({
            success: true,
            data: projects.map(project =>
                this.toResponse(project)
            )
        });

    };

    delete: RequestHandler = async (req, res) => {
        const { params } = this.getValidated<ProjectParams>(res);

        await this.deleteFeaturedProject.execute(params.id);

        res.status(204).send();
    };


    private toMediaFile(file: Express.Multer.File): MediaFile {
        return {
            data: file.buffer,
            filename: file.originalname,
            contentType: file.mimetype
        };
    }

}
