
import { apiClient } from "@/api/api-client";

import type { ApiSuccessResponse } from
    "@/api/api-response.types";

import type {
    FeaturedProject,
    FeaturedProjectId,
    FeaturedProjectFilters,
    CreateFeaturedProjectInput,
    UpdateFeaturedProjectInput,
    UpdateFeaturedProjectMediaInput
} from "./featured.types";


export class FeaturedProjectService {

    private readonly basePath = "/api/featured";


    private projectPath(id: FeaturedProjectId): string {

        return `${this.basePath}/${encodeURIComponent(id)}`;

    }


    // Retrieve projects

    async getAll(
        filters: FeaturedProjectFilters = {}
    ): Promise<FeaturedProject[]> {

        const params = new URLSearchParams();


        if (filters.status) {

            params.set("status", filters.status);

        }


        if (filters.serviceType) {

            params.set("serviceType", filters.serviceType);

        }


        const query = params.toString();

        const path = query
            ? `${this.basePath}?${query}`
            : this.basePath;


        const response = await apiClient.get<
            ApiSuccessResponse<FeaturedProject[]>
        >(path);


        return response.data;

    }


    // Retrieve individual project

    async getById(
        id: FeaturedProjectId
    ): Promise<FeaturedProject> {

        const response = await apiClient.get<
            ApiSuccessResponse<FeaturedProject>
        >(this.projectPath(id));


        return response.data;

    }


    // Create project

    async create(
        input: CreateFeaturedProjectInput
    ): Promise<FeaturedProject> {

        const response = await apiClient.post<
            ApiSuccessResponse<FeaturedProject>
        >(this.basePath, input);


        return response.data;

    }


    // Update project details

    async update(
        id: FeaturedProjectId,
        input: UpdateFeaturedProjectInput
    ): Promise<FeaturedProject> {

        const response = await apiClient.patch<
            ApiSuccessResponse<FeaturedProject>
        >(this.projectPath(id), input);


        return response.data;

    }


    // Update project media

    async updateMedia(
        id: FeaturedProjectId,
        input: UpdateFeaturedProjectMediaInput
    ): Promise<FeaturedProject> {

        const formData = new FormData();


        if (input.image === null) {

            formData.append("removeImage", "true");

        } else if (input.image !== undefined) {

            formData.append("image", input.image);

        }


        if (input.video === null) {

            formData.append("removeVideo", "true");

        } else if (input.video !== undefined) {

            formData.append("video", input.video);

        }


        if (input.thumbnail !== undefined) {

            formData.append(
                "thumbnail",
                input.thumbnail
            );

        }


        const response = await apiClient.patch<
            ApiSuccessResponse<FeaturedProject>
        >(
            `${this.projectPath(id)}/media`,
            formData
        );


        return response.data;

    }


    // Publish project

    async publish(
        id: FeaturedProjectId
    ): Promise<FeaturedProject> {

        const response = await apiClient.patch<
            ApiSuccessResponse<FeaturedProject>
        >(`${this.projectPath(id)}/publish`);


        return response.data;

    }


    // Unpublish project

    async unpublish(
        id: FeaturedProjectId
    ): Promise<FeaturedProject> {

        const response = await apiClient.patch<
            ApiSuccessResponse<FeaturedProject>
        >(`${this.projectPath(id)}/unpublish`);


        return response.data;

    }


    // Delete project

    async delete(
        id: FeaturedProjectId
    ): Promise<void> {

        await apiClient.delete<void>(
            this.projectPath(id)
        );

    }

}


export const featuredProjectService =
    new FeaturedProjectService();
