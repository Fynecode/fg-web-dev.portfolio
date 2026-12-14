import type { ProjectMedia } from
    "../value-objects/project-media.value-object.js";

export type FeaturedProjectId = string;

export type FeaturedProjectStatus =
    "draft" | "published";

export type FeaturedProjectServiceType =
    | "business_website"
    | "internal_tool"
    | "automated_workflow";


export interface FeaturedProjectProps {
    id: FeaturedProjectId;
    title: string;
    description: string | null;
    link: string | null;
    serviceType: FeaturedProjectServiceType;
    status: FeaturedProjectStatus;
    media: ProjectMedia;
    createdAt: Date;
    updatedAt: Date;
}


export type NewFeaturedProjectData = Omit<
    FeaturedProjectProps,
    "id" | "createdAt" | "updatedAt"
>;


export interface UpdateFeaturedProjectDetails {
    title?: string;
    description?: string | null;
    link?: string | null;
    serviceType?: FeaturedProjectServiceType;
}


export interface FeaturedProjectFilters {
    status?: FeaturedProjectStatus;
    serviceType?: FeaturedProjectServiceType;
}