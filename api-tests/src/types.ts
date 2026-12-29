/** Minimal response types for the GraphQL selections made by this suite. */
export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage?: boolean;
  startCursor?: string | null;
  endCursor: string | null;
}

export interface Post {
  id: string;
  name: string;
  tagline?: string;
  slug: string;
  url?: string;
  votesCount: number;
  commentsCount?: number;
  createdAt?: string;
  featuredAt?: string | null;
  user?: { id?: string; name?: string; username: string } | null;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  followersCount: number;
}

export interface User {
  id: string;
  name: string;
  username: string;
  headline?: string | null;
}

export interface GraphQLError {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: Array<string | number>;
  extensions?: Record<string, unknown>;
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}
