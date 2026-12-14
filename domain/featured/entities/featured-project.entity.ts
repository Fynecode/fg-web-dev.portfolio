import type {
    FeaturedProjectProps,
    FeaturedProjectStatus,
    FeaturedProjectServiceType,
    UpdateFeaturedProjectDetails
} from "../types/featured-project.types.js";

import type { ProjectMedia } from
    "../value-objects/project-media.value-object.js";

import { InvalidFeaturedProjectError } from
    "../errors/invalid-featured-project.error.js";

export class FeaturedProject {

    private constructor(
        private readonly props: FeaturedProjectProps
    ) {}


    static create(
        props: FeaturedProjectProps
    ): FeaturedProject {

        if (!props.id.trim()) {
            throw new InvalidFeaturedProjectError(
                "Featured project ID cannot be empty."
            );
        }

        return new FeaturedProject({
            ...props,
            title: this.validateTitle(props.title),
            link: this.validateLink(props.link),
            createdAt: new Date(props.createdAt),
            updatedAt: new Date(props.updatedAt)
        });

    }


    get id(): string {
        return this.props.id;
    }

    get title(): string {
        return this.props.title;
    }

    get description(): string | null {
        return this.props.description;
    }

    get link(): string | null {
        return this.props.link;
    }

    get serviceType(): FeaturedProjectServiceType {
        return this.props.serviceType;
    }

    get status(): FeaturedProjectStatus {
        return this.props.status;
    }

    get media(): ProjectMedia {
        return this.props.media;
    }

    get createdAt(): Date {
        return new Date(this.props.createdAt);
    }

    get updatedAt(): Date {
        return new Date(this.props.updatedAt);
    }


    updateDetails(
        data: UpdateFeaturedProjectDetails
    ): void {

        const title = data.title !== undefined
            ? FeaturedProject.validateTitle(data.title)
            : this.props.title;

        const link = data.link !== undefined
            ? FeaturedProject.validateLink(data.link)
            : this.props.link;

        this.props.title = title;
        this.props.link = link;

        if (data.description !== undefined) {
            this.props.description = data.description;
        }

        if (data.serviceType !== undefined) {
            this.props.serviceType = data.serviceType;
        }

    }


    updateMedia(media: ProjectMedia): void {
        this.props.media = media;
    }


    publish(): void {
        this.props.status = "published";
    }


    unpublish(): void {
        this.props.status = "draft";
    }


    toObject(): FeaturedProjectProps {

        return {
            ...this.props,
            createdAt: new Date(this.props.createdAt),
            updatedAt: new Date(this.props.updatedAt)
        };

    }


    static validateTitle(title: string): string {

        const normalizedTitle = title.trim();

        if (!normalizedTitle) {
            throw new InvalidFeaturedProjectError(
                "Featured project title cannot be empty."
            );
        }

        return normalizedTitle;

    }


    static validateLink(
        link: string | null
    ): string | null {

        if (link === null || link.trim() === "") {
            return null;
        }

        const normalizedLink = link.trim();

        try {

            const url = new URL(normalizedLink);

            if (
                url.protocol !== "http:" &&
                url.protocol !== "https:"
            ) {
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