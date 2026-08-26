import { ClientSession, Model, QueryFilter, UpdateQuery } from 'mongoose';

import { QueryOptions } from '../types/query-options.type';
import { PaginationOptions, PaginationResult } from '../types/pagination.type';

export abstract class BaseRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  async create(
    data: Partial<TDocument>,
    options?: QueryOptions,
    session?: ClientSession,
  ): Promise<TDocument> {
    const [document] = await this.model.create([data as any], {
      session: session ?? options?.session,
    });

    return document;
  }

  async findById(
    id: string,
    options?: QueryOptions & {
      includeDeleted?: boolean;
    },
  ): Promise<TDocument | null> {
    const filter: QueryFilter<TDocument> = {
      _id: id,
    };

    if (!options?.includeDeleted) {
      (filter as any).isDeleted = false;
    }

    let query = this.model.findOne(filter);

    if (options?.select) {
      query = query.select(options.select);
    }

    if (options?.populate) {
      query = query.populate(options.populate as any);
    }

    return query.exec();
  }

  async findOne(
    filter: QueryFilter<TDocument>,
    options?: QueryOptions & {
      includeDeleted?: boolean;
    },
  ): Promise<TDocument | null> {
    const queryFilter: QueryFilter<TDocument> = {
      ...filter,
    };
    if (!options?.includeDeleted) {
      (queryFilter as any).isDeleted = false;
    }
    let query = this.model.findOne(queryFilter);
    if (options?.select) {
      query = query.select(options.select);
    }
    if (options?.populate) {
      query = query.populate(options.populate as any);
    }
    return query.exec();
  }

  async findByField<K extends keyof TDocument>(
    field: K,
    value: TDocument[K],
    options?: QueryOptions & {
      includeDeleted?: boolean;
    },
  ): Promise<TDocument | null> {
    return this.findOne(
      {
        [field]: value,
      } as QueryFilter<TDocument>,
      options,
    );
  }

  async findAll(
    filter: QueryFilter<TDocument> = {},
    options?: QueryOptions & {
      includeDeleted?: boolean;
    },
  ): Promise<TDocument[]> {
    const queryFilter: QueryFilter<TDocument> = {
      ...filter,
    };

    if (!options?.includeDeleted) {
      (queryFilter as any).isDeleted = false;
    }

    let query = this.model.find(queryFilter);

    if (options?.select) {
      query = query.select(options.select);
    }

    if (options?.populate) {
      query = query.populate(options.populate as any);
    }

    if (options?.sort) {
      query = query.sort(options.sort);
    }

    return query.exec();
  }

  async updateById(
    id: string,
    update: UpdateQuery<TDocument>,
    options?: QueryOptions,
    session?: ClientSession,
  ): Promise<TDocument | null> {
    return this.model.findByIdAndUpdate(id, update, {
      new: true,
      ...options,
      session,
    });
  }

  async hardDelete(
    id: string,
    session?: ClientSession,
  ): Promise<TDocument | null> {
    return this.model.findOneAndDelete(
      {
        _id: id,
      },
      {
        session,
      },
    );
  }

  async exists(filter: QueryFilter<TDocument>): Promise<boolean> {
    const exists = await this.model.exists({
      ...filter,
      isDeleted: false,
    });

    return !!exists;
  }

  async count(filter: QueryFilter<TDocument> = {}): Promise<number> {
    return this.model.countDocuments({
      ...filter,
      isDeleted: false,
    });
  }

  async softDelete(
    id: string,
    session?: ClientSession,
  ): Promise<TDocument | null> {
    return this.model.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        isDeleted: true,
        deletedAt: new Date(),
      },
      {
        new: true,
        session,
      },
    );
  }

  async restore(
    id: string,
    session?: ClientSession,
  ): Promise<TDocument | null> {
    return this.model.findOneAndUpdate(
      {
        _id: id,
        isDeleted: true,
      },
      {
        isDeleted: false,
        $unset: {
          deletedAt: 1,
        },
      },
      {
        new: true,
        session,
      },
    );
  }

  async paginate(
    options: PaginationOptions = {},
  ): Promise<PaginationResult<TDocument>> {
    const {
      page = 1,
      limit = 10,
      search,
      searchFields = [],
      filter = {},
      select,
      populate,
      sort = {
        createdAt: -1,
      },
    } = options;

    const query: QueryFilter<TDocument> = {
      ...filter,
      isDeleted: false,
    };

    if (search && searchFields.length) {
      query.$or = searchFields.map((field) => ({
        [field]: {
          $regex: search,
          $options: 'i',
        },
      })) as any;
    }

    let findQuery = this.model
      .find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort(sort);

    if (select) {
      findQuery = findQuery.select(select);
    }

    if (populate) {
      findQuery = findQuery.populate(populate as any);
    }

    const [data, total] = await Promise.all([
      findQuery.exec(),
      this.model.countDocuments(query),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    };
  }
}
