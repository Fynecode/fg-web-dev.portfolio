import {
    describe,
    it,
    expect
} from "vitest";

import {
    ImageAsset,
    VideoAsset,
    ProjectMedia,
    InvalidProjectMediaError
} from "../../../../domain/featured/value-objects/project-media.value-object.js";

import type {
    ImageAssetProps,
    VideoAssetProps
} from "../../../../domain/featured/value-objects/project-media.value-object.js";


function createImageProps(
    overrides: Partial<ImageAssetProps> = {}
): ImageAssetProps {

    return {

        url: "https://example.com/image.jpg",

        storageKey: "projects/image",

        ...overrides

    };

}


function createVideoProps(
    overrides: Partial<VideoAssetProps> = {}
): VideoAssetProps {

    return {

        url: "https://example.com/video.mp4",

        storageKey: "projects/video",

        thumbnail: createImageProps(),

        ...overrides

    };

}


describe("ImageAsset", () => {


    it("should create a valid image asset", () => {

        const props = createImageProps();

        const image = new ImageAsset(props);

        expect(image.url).toBe(props.url);

        expect(image.storageKey).toBe(props.storageKey);

    });


    it("should normalize image properties", () => {

        const image = new ImageAsset({

            url: "  https://example.com/image.jpg  ",

            storageKey: "  projects/image  "

        });

        expect(image.url).toBe(
            "https://example.com/image.jpg"
        );

        expect(image.storageKey).toBe("projects/image");

    });


    it.each([
        "",
        "invalid-url",
        "ftp://example.com/image.jpg",
        "data:image/png;base64,abc"
    ])("should reject an invalid image URL: %s", url => {

        expect(() =>
            new ImageAsset(
                createImageProps({ url })
            )
        ).toThrow(InvalidProjectMediaError);

    });


    it.each([
        "",
        "   "
    ])("should reject an empty storage key", storageKey => {

        expect(() =>
            new ImageAsset(
                createImageProps({ storageKey })
            )
        ).toThrow(InvalidProjectMediaError);

    });

});


describe("VideoAsset", () => {


    it("should create a valid video asset", () => {

        const props = createVideoProps();

        const video = new VideoAsset(props);

        expect(video.url).toBe(props.url);

        expect(video.storageKey).toBe(props.storageKey);

        expect(video.thumbnail).toBeInstanceOf(ImageAsset);

        expect(video.thumbnail.url).toBe(
            props.thumbnail.url
        );

        expect(video.thumbnail.storageKey).toBe(
            props.thumbnail.storageKey
        );

    });


    it("should normalize video properties", () => {

        const video = new VideoAsset(
            createVideoProps({

                url: "  https://example.com/video.mp4  ",

                storageKey: "  projects/video  "

            })
        );

        expect(video.url).toBe(
            "https://example.com/video.mp4"
        );

        expect(video.storageKey).toBe("projects/video");

    });


    it.each([
        "",
        "invalid-url",
        "ftp://example.com/video.mp4"
    ])("should reject an invalid video URL: %s", url => {

        expect(() =>
            new VideoAsset(
                createVideoProps({ url })
            )
        ).toThrow(InvalidProjectMediaError);

    });


    it.each([
        "",
        "   "
    ])("should reject an empty video storage key", storageKey => {

        expect(() =>
            new VideoAsset(
                createVideoProps({ storageKey })
            )
        ).toThrow(InvalidProjectMediaError);

    });


    it("should reject an invalid thumbnail URL", () => {

        expect(() =>
            new VideoAsset(
                createVideoProps({

                    thumbnail: createImageProps({
                        url: "invalid-url"
                    })

                })
            )
        ).toThrow(InvalidProjectMediaError);

    });


    it("should reject an invalid thumbnail storage key", () => {

        expect(() =>
            new VideoAsset(
                createVideoProps({

                    thumbnail: createImageProps({
                        storageKey: ""
                    })

                })
            )
        ).toThrow(InvalidProjectMediaError);

    });

});


describe("ProjectMedia", () => {


    it("should support empty media", () => {

        const media = new ProjectMedia({

            image: null,

            video: null

        });

        expect(media.image).toBeNull();

        expect(media.video).toBeNull();

        expect(media.hasImage()).toBe(false);

        expect(media.hasVideo()).toBe(false);

        expect(media.isEmpty()).toBe(true);

    });


    it("should support image-only media", () => {

        const media = new ProjectMedia({

            image: createImageProps(),

            video: null

        });

        expect(media.image).toBeInstanceOf(ImageAsset);

        expect(media.hasImage()).toBe(true);

        expect(media.hasVideo()).toBe(false);

        expect(media.isEmpty()).toBe(false);

    });


    it("should support video-only media", () => {

        const media = new ProjectMedia({

            image: null,

            video: createVideoProps()

        });

        expect(media.video).toBeInstanceOf(VideoAsset);

        expect(media.hasImage()).toBe(false);

        expect(media.hasVideo()).toBe(true);

        expect(media.isEmpty()).toBe(false);

    });


    it("should support both image and video media", () => {

        const media = new ProjectMedia({

            image: createImageProps(),

            video: createVideoProps()

        });

        expect(media.hasImage()).toBe(true);

        expect(media.hasVideo()).toBe(true);

        expect(media.isEmpty()).toBe(false);

    });


    it("should reject invalid image properties", () => {

        expect(() =>
            new ProjectMedia({

                image: createImageProps({
                    url: "invalid-url"
                }),

                video: null

            })
        ).toThrow(InvalidProjectMediaError);

    });


    it("should reject invalid video properties", () => {

        expect(() =>
            new ProjectMedia({

                image: null,

                video: createVideoProps({
                    storageKey: ""
                })

            })
        ).toThrow(InvalidProjectMediaError);

    });


    it("should serialize empty media", () => {

        const media = new ProjectMedia({

            image: null,

            video: null

        });

        expect(media.toObject()).toEqual({

            image: null,

            video: null

        });

    });


    it("should serialize image and video assets", () => {

        const props = {

            image: createImageProps(),

            video: createVideoProps()

        };

        const media = new ProjectMedia(props);

        expect(media.toObject()).toEqual(props);

    });


    it("should protect its state from external mutations", () => {

        const props = {

            image: createImageProps(),

            video: createVideoProps()

        };

        const media = new ProjectMedia(props);

        const original = media.toObject();

        props.image.url = "modified";

        props.video.thumbnail.storageKey = "modified";

        expect(media.toObject()).toEqual(original);

    });


    it("should return independent serialized properties", () => {

        const media = new ProjectMedia({

            image: createImageProps(),

            video: createVideoProps()

        });

        const original = media.toObject();

        const exported = media.toObject();

        if (exported.image) {

            exported.image.url = "modified";

        }

        if (exported.video) {

            exported.video.thumbnail.storageKey = "modified";

        }

        expect(media.toObject()).toEqual(original);

    });

});