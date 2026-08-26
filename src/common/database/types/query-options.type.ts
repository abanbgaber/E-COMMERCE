import { ClientSession, PopulateOptions } from 'mongoose';
/*export interface QueryOptions {
  page?: number;
  limit?: number;
  sort?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: Record<string, any>;
  populate?: string | string[];
  select?: string;
}*/
export interface QueryOptions {
  select?: string | Record<string, number>;
  populate?: string | PopulateOptions | PopulateOptions[];
  sort?: Record<string, 1 | -1>;
  session?: ClientSession;
}