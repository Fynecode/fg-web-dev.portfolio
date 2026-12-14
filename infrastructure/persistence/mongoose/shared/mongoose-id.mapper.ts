import type { Types } from "mongoose";

export class MongooseIdMapper {

    static toDomain<T extends { _id: Types.ObjectId }>(
        document: T
    ): Omit<T, "_id"> & { id: string } {

        const { _id, ...properties } = document;

        return {
            ...properties,
            id: _id.toString()
        };

    }


    static toPersistence<T extends { id: string }>(
        entity: T
    ): Omit<T, "id"> & { _id: string } {

        const { id, ...properties } = entity;

        return {
            ...properties,
            _id: id
        };

    }

}