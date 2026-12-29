import { beforeAll, describe, expect, test } from "bun:test";
import { createClientFromEnv, type GraphQLClient } from "../client";
import type { Topic } from "../types";

describe("GraphQL topics", () => {
  let client: GraphQLClient;

  beforeAll(() => {
    client = createClientFromEnv();
  });

  test("lists topics with valid core fields", async () => {
    const response = await client.query<{
      topics: { totalCount: number; edges: Array<{ node: Topic }> };
    }>(`query { topics(first: 5) {
      totalCount
      edges { node { id name slug description followersCount } }
    } }`);

    expect(response.errors).toBeUndefined();
    expect(response.data).toBeDefined();
    const topics = response.data!.topics.edges;
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.length).toBeLessThanOrEqual(5);
    for (const { node } of topics) {
      expect(node.id).toBeTruthy();
      expect(node.name.trim().length).toBeGreaterThan(0);
      expect(node.slug.trim().length).toBeGreaterThan(0);
      expect(node.followersCount).toBeGreaterThanOrEqual(0);
    }
  });

  test("retrieves a topic by a slug returned from the topics connection", async () => {
    const list = await client.query<{
      topics: { edges: Array<{ node: { slug: string } }> };
    }>(`query { topics(first: 1) { edges { node { slug } } } }`);

    expect(list.errors).toBeUndefined();
    const slug = list.data?.topics.edges[0]?.node.slug;
    expect(slug).toBeTruthy();

    const response = await client.query<{ topic: Topic | null }>(
      `query TopicBySlug($slug: String!) {
        topic(slug: $slug) { id name slug followersCount }
      }`,
      { slug }
    );

    expect(response.errors).toBeUndefined();
    expect(response.data?.topic).not.toBeNull();
    expect(response.data!.topic!.slug).toBe(slug);
  });
});
