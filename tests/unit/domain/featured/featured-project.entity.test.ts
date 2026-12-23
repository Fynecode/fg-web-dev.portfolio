import {
    describe,
    it,
    expect
} from "vitest";

import { FeaturedProject } from
    "../../../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from
    "../../../../domain/featured/value-objects/project-media.value-object.js";

import { InvalidFeaturedProjectError } from
    "../../../../domain/featured/errors/invalid-featured-project.error.js";

import {
    createFeaturedProject,
    createFeaturedProjectProps
} from "../../../fixtures/featured-project.fixture.js";


describe("FeaturedProject", () => {


    describe("Creation", () => {

        it("should create a valid featured project", () => {

            const props = createFeaturedProjectProps();

            const project = FeaturedProject.create(props);

            expect(project.toObject()).toEqual(props);

        });


        it("should reject an empty project ID", () => {

            expect(() =>
                createFeaturedProject({
                    id: "   "
                })
            ).toThrow(InvalidFeaturedProjectError);

        });


        it("should normalize the project title", () => {

            const project = createFeaturedProject({
                title: "  Business Website  "
            });

            expect(project.title).toBe("Business Website");

        });


        it("should reject an empty title", () => {

            expect(() =>
                createFeaturedProject({
                    title: "   "
                })
            ).toThrow(InvalidFeaturedProjectError);

        });


        it("should normalize the project link", () => {

            const project = createFeaturedProject({
                link: "  https://example.com  "
            });

            expect(project.link).toBe(
                "https://example.com"
            );

        });


        it.each([
            "https://example.com",
            "http://example.com"
        ])("should accept the link %s", link => {

            const project = createFeaturedProject({
                link
            });

            expect(project.link).toBe(link);

        });


        it.each([
            "invalid-url",
            "ftp://example.com",
            "javascript:alert(1)"
        ])("should reject the link %s", link => {

            expect(() =>
                createFeaturedProject({ link })
            ).toThrow(InvalidFeaturedProjectError);

        });


        it.each([
            null,
            "",
            "   "
        ])("should normalize an absent link to null", link => {

            const project = createFeaturedProject({
                link
            });

            expect(project.link).toBeNull();

        });


        it("should allow a null description", () => {

            const project = createFeaturedProject({
                description: null
            });

            expect(project.description).toBeNull();

        });

    });


    describe("Updating details", () => {

        it("should update project details", () => {

            const project = createFeaturedProject();

            project.updateDetails({

                title: "Updated Project",

                description: "Updated description",

                link: "https://updated.example.com",

                serviceType: "business_website"

            });

            expect(project.title).toBe("Updated Project");

            expect(project.description).toBe(
                "Updated description"
            );

            expect(project.link).toBe(
                "https://updated.example.com"
            );

            expect(project.serviceType).toBe(
                "business_website"
            );

        });


        it("should preserve omitted properties", () => {

            const project = createFeaturedProject();

            const original = project.toObject();

            project.updateDetails({
                title: "Updated Title"
            });

            expect(project.toObject()).toEqual({
                ...original,
                title: "Updated Title"
            });

        });


        it("should allow removing the description and link", () => {

            const project = createFeaturedProject();

            project.updateDetails({
                description: null,
                link: null
            });

            expect(project.description).toBeNull();

            expect(project.link).toBeNull();

        });


        it("should reject an invalid updated title", () => {

            const project = createFeaturedProject();

            expect(() =>
                project.updateDetails({
                    title: ""
                })
            ).toThrow(InvalidFeaturedProjectError);

        });


        it("should reject an invalid updated link", () => {

            const project = createFeaturedProject();

            expect(() =>
                project.updateDetails({
                    link: "invalid-url"
                })
            ).toThrow(InvalidFeaturedProjectError);

        });


        it("should preserve its state when validation fails", () => {

            const project = createFeaturedProject();

            const original = project.toObject();

            expect(() =>
                project.updateDetails({

                    title: "New Title",

                    description: "New Description",

                    link: "invalid-url"

                })
            ).toThrow(InvalidFeaturedProjectError);

            expect(project.toObject()).toEqual(original);

        });

    });


    describe("Publication", () => {

        it("should publish a draft project", () => {

            const project = createFeaturedProject();

            project.publish();

            expect(project.status).toBe("published");

        });


        it("should unpublish a published project", () => {

            const project = createFeaturedProject({
                status: "published"
            });

            project.unpublish();

            expect(project.status).toBe("draft");

        });


        it("should allow repeated publication", () => {

            const project = createFeaturedProject();

            project.publish();

            project.publish();

            expect(project.status).toBe("published");

        });


        it("should allow repeated unpublication", () => {

            const project = createFeaturedProject();

            project.unpublish();

            project.unpublish();

            expect(project.status).toBe("draft");

        });

    });


    describe("Media", () => {

        it("should replace project media", () => {

            const project = createFeaturedProject();

            const media = new ProjectMedia({

                image: {
                    url: "https://example.com/image.jpg",
                    storageKey: "projects/image"
                },

                video: null

            });

            project.updateMedia(media);

            expect(project.media).toBe(media);

            expect(project.media.hasImage()).toBe(true);

        });


        it("should allow removing all project media", () => {

            const project = createFeaturedProject({

                media: new ProjectMedia({

                    image: {
                        url: "https://example.com/image.jpg",
                        storageKey: "projects/image"
                    },

                    video: null

                })

            });

            project.updateMedia(
                new ProjectMedia({
                    image: null,
                    video: null
                })
            );

            expect(project.media.isEmpty()).toBe(true);

        });

    });


    describe("Encapsulation", () => {

        it("should protect dates supplied during creation", () => {

            const props = createFeaturedProjectProps();

            const project = FeaturedProject.create(props);

            const originalCreatedAt = project.createdAt;

            const originalUpdatedAt = project.updatedAt;

            props.createdAt.setFullYear(2000);

            props.updatedAt.setFullYear(2000);

            expect(project.createdAt).toEqual(
                originalCreatedAt
            );

            expect(project.updatedAt).toEqual(
                originalUpdatedAt
            );

        });


        it("should return defensive copies of dates", () => {

            const project = createFeaturedProject();

            const originalCreatedAt = project.createdAt;

            const originalUpdatedAt = project.updatedAt;

            project.createdAt.setFullYear(2000);

            project.updatedAt.setFullYear(2000);

            expect(project.createdAt).toEqual(
                originalCreatedAt
            );

            expect(project.updatedAt).toEqual(
                originalUpdatedAt
            );

        });


        it("should protect internal state from exported properties", () => {

            const project = createFeaturedProject();

            const original = project.toObject();

            const exported = project.toObject();

            exported.title = "Modified externally";

            exported.createdAt.setFullYear(2000);

            exported.updatedAt.setFullYear(2000);

            expect(project.toObject()).toEqual(original);

        });

    });

});