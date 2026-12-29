import { beforeAll, describe, expect, test } from "bun:test";
import { createClientFromEnv, type GraphQLClient } from "../client";
import type { PageInfo, Post } from "../types";

describe("GraphQL posts", () => {
  let client: GraphQLClient;

  beforeAll(() => {
    client = createClientFromEnv();
  });

  test("returns recent posts with valid core fields", async () => {
    const response = await client.query<{
      posts: { edges: Array<{ node: Post }>; pageInfo: PageInfo };
    }>(
      `query RecentPosts($first: Int!) {
        posts(first: $first) {
          pageInfo { hasNextPage endCursor }
          edges { node { id name tagline slug url votesCount commentsCount createdAt } }
        }
      }`,
      { first: 5 }
    );

    expect(response.errors).toBeUndefined();
    expect(response.data).toBeDefined();
    const posts = response.data!.posts.edges;
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.length).toBeLessThanOrEqual(5);

    for (const { node } of posts) {
      expect(node.id).toBeTruthy();
      expect(node.name.trim().length).toBeGreaterThan(0);
      expect(node.slug.trim().length).toBeGreaterThan(0);
      expect(node.url).toMatch(/^https?:\/\//);
      expect(node.votesCount).toBeGreaterThanOrEqual(0);
      expect(node.commentsCount).toBeGreaterThanOrEqual(0);
    }
  });

  test("returns a non-overlapping next page when a next cursor exists", async () => {
    const first = await client.query<{
      posts: { pageInfo: PageInfo; edges: Array<{ node: { id: string } }> };
    }>(`query { posts(first: 3) { pageInfo { hasNextPage endCursor } edges { node { id } } } }`);

    expect(first.errors).toBeUndefined();
    expect(first.data).toBeDefined();
    expect(first.data!.posts.edges.length).toBeGreaterThan(0);

    const { hasNextPage, endCursor } = first.data!.posts.pageInfo;
    if (!hasNextPage) return;
    expect(endCursor).toBeTruthy();

    const second = await client.query<{
      posts: { edges: Array<{ node: { id: string } }> };
    }>(
      `query NextPosts($first: Int!, $after: String) {
        posts(first: $first, after: $after) { edges { node { id } } }
      }`,
      { first: 3, after: endCursor }
    );

    expect(second.errors).toBeUndefined();
    expect(second.data).toBeDefined();
    const firstIds = new Set(first.data!.posts.edges.map(({ node }) => node.id));
    for (const { node } of second.data!.posts.edges) {
      expect(node.id).toBeTruthy();
      expect(firstIds.has(node.id)).toBe(false);
    }
  });

  test("retrieves a post by a slug returned from the posts connection", async () => {
    const list = await client.query<{
      posts: { edges: Array<{ node: { slug: string } }> };
    }>(`query { posts(first: 1) { edges { node { slug } } } }`);

    expect(list.errors).toBeUndefined();
    const slug = list.data?.posts.edges[0]?.node.slug;
    expect(slug).toBeTruthy();

    const response = await client.query<{ post: Post | null }>(
      `query PostBySlug($slug: String!) {
        post(slug: $slug) { id name tagline slug votesCount }
      }`,
      { slug }
    );

    expect(response.errors).toBeUndefined();
    expect(response.data?.post).not.toBeNull();
    expect(response.data!.post!.slug).toBe(slug);
    expect(response.data!.post!.name.trim().length).toBeGreaterThan(0);
  });
});
