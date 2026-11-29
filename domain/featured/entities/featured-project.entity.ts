import type { ProjectMedia } from "../value-objects/project-media.value-object.js";
import { InvalidFeaturedProjectError } from "../errors/invalid-featured-project.error.js"

export type FeaturedProjectStatus = "draft" | "published";

export type FeaturedProjectServiceType =
    | "business_website"
    | "internal_tool"
    | "automated_workflow";

export interface FeaturedProjectProps {
    id: string;
    title: string;
    description: string | null;
    link: string | null;
    serviceType: FeaturedProjectServiceType;
    status: FeaturedProjectStatus;
    media: ProjectMedia;
    createdAt: Date;
    updatedAt: Date;
}

export interface UpdateFeaturedProjectDetails {
    title?: string;
    description?: string | null;
    link?: string | null;
    serviceType?: FeaturedProjectServiceType;
}

export class FeaturedProject {
    private readonly _id: string;

    private _title: string;
    private _description: string | null;
    private _link: string | null;
    private _serviceType: FeaturedProjectServiceType;
    private _status: FeaturedProjectStatus;
    private _media: ProjectMedia;

    private readonly _createdAt: Date;
    private _updatedAt: Date;

    constructor(props: FeaturedProjectProps) {
        if (!props.id.trim()) {
            throw new InvalidFeaturedProjectError(
                "Featured project ID cannot be empty."
            );
        }

        this._id = props.id;
        this._title = FeaturedProject.validateTitle(props.title);
        this._description = props.description;
        this._link = FeaturedProject.validateLink(props.link);
        this._serviceType = props.serviceType;
        this._status = props.status;
        this._media = props.media;

        this._createdAt = new Date(props.createdAt);
        this._updatedAt = new Date(props.updatedAt);
    }

    get id(): string {
        return this._id;
    }

    get title(): string {
        return this._title;
    }

    get description(): string | null {
        return this._description;
    }

    get link(): string | null {
        return this._link;
    }

    get serviceType(): FeaturedProjectServiceType {
        return this._serviceType;
    }

    get status(): FeaturedProjectStatus {
        return this._status;
    }

    get media(): ProjectMedia {
        return this._media;
    }

    get createdAt(): Date {
        return new Date(this._createdAt);
    }

    get updatedAt(): Date {
        return new Date(this._updatedAt);
    }

    updateDetails(data: UpdateFeaturedProjectDetails): void {
        if (data.title !== undefined) {
            this._title = FeaturedProject.validateTitle(data.title);
        }

        if (data.description !== undefined) {
            this._description = data.description;
        }

        if (data.link !== undefined) {
            this._link = FeaturedProject.validateLink(data.link);
        }

        if (data.serviceType !== undefined) {
            this._serviceType = data.serviceType;
        }

        this.touch();
    }

    updateMedia(media: ProjectMedia): void {
        this._media = media;
        this.touch();
    }

    publish(): void {
        this._status = "published";
        this.touch();
    }

    unpublish(): void {
        this._status = "draft";
        this.touch();
    }

    private touch(): void {
        this._updatedAt = new Date();
    }

    private static validateTitle(title: string): string {
        const normalizedTitle = title.trim();

        if (!normalizedTitle) {
            throw new InvalidFeaturedProjectError(
                "Featured project title cannot be empty."
            );
        }

        return normalizedTitle;
    }

    private static validateLink(link: string | null): string | null {
        if (link === null || link.trim() === "") {
            return null;
        }

        const normalizedLink = link.trim();

        try {
            const url = new URL(normalizedLink);

            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error();
            }

            return normalizedLink;
        } catch {
            throw new InvalidFeaturedProjectError(
                "Featured project link must be a valid HTTP or HTTPS URL."
            );
        }
    }
}
