import { describe, expect, test } from "bun:test";
import { GraphQLClient } from "../client";

describe("GraphQL authentication and error handling", () => {
  test("rejects an absent token and reports an invalid token as a structured error", async () => {
    expect(() => new GraphQLClient("")).toThrow(/PRODUCTHUNT_TOKEN/);
    expect(() => new GraphQLClient("your_developer_token_here")).toThrow(/PRODUCTHUNT_TOKEN/);

    const client = new GraphQLClient("invalid-test-token-not-a-real-credential");
    const response = await client.query<{ posts: { edges: unknown[] } }>(
      `query { posts(first: 1) { edges { node { id } } } }`
    );

    // The endpoint has been observed to reject invalid credentials at HTTP level.
    // Assert the client surfaces a failure without coupling to a single HTTP status.
    expect(response.errors).toBeDefined();
    expect(response.errors!.length).toBeGreaterThan(0);
    expect(response.data).toBeUndefined();
    expect(response.errors![0].message.length).toBeGreaterThan(0);
  });
});
