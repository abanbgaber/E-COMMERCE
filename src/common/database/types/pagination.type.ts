import { QueryFilter } from 'mongoose';
import { QueryOptions } from './query-options.type';

export interface PaginationOptions extends QueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  searchFields?: string[];
  filter?: QueryFilter<any>;
}

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}