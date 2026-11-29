import { Types } from "mongoose";

import type { FeaturedProjectIdGenerator } from "../../../../application/featured/ports/featured-project-id-generator.js";

export class MongooseFeaturedProjectIdGenerator
    implements FeaturedProjectIdGenerator {

    generate(): string {
        return new Types.ObjectId().toString();
    }
}