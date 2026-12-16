
export type FeaturedProjectId = string;


export type FeaturedProjectStatus =
    | "draft"
    | "published";


export type FeaturedProjectServiceType =
    | "business_website"
    | "internal_tool"
    | "automated_workflow";


// Media

export interface ImageAsset {

    url: string;

}


export interface VideoAsset {

    url: string;

    thumbnail: ImageAsset;

}


export interface ProjectMedia {

    image: ImageAsset | null;

    video: VideoAsset | null;

}


// Featured project

export interface FeaturedProject {

    id: FeaturedProjectId;

    title: string;

    description: string | null;

    link: string | null;

    serviceType: FeaturedProjectServiceType;

    status: FeaturedProjectStatus;

    media: ProjectMedia;

    createdAt: string;

    updatedAt: string;

}


// Create project

export interface CreateFeaturedProjectInput {

    title: string;

    description?: string | null;

    link?: string | null;

    serviceType: FeaturedProjectServiceType;

}


// Update project details

export type UpdateFeaturedProjectInput =
    Partial<CreateFeaturedProjectInput>;


// Update project media

export interface UpdateFeaturedProjectMediaInput {

    image?: File | null;

    video?: File | null;

    thumbnail?: File;

}


// Project filters

export interface FeaturedProjectFilters {

    status?: FeaturedProjectStatus;

    serviceType?: FeaturedProjectServiceType;

}
