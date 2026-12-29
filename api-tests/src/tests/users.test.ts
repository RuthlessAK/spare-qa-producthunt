
import { beforeAll, describe, expect, test } from "bun:test";
import { createClientFromEnv, type GraphQLClient } from "../client";
import type { User } from "../types";

describe("GraphQL users", () => {
  let client: GraphQLClient;

  beforeAll(() => {
    client = createClientFromEnv();
  });

  test("resolves the maker associated with a recent post", async () => {
    const posts = await client.query<{
      posts: {
        edges: Array<{
          node: { user: { username: string } | null };
        }>;
      };
    }>(
      `query {
        posts(first: 1) {
          edges {
            node {
              user {
                username
              }
            }
          }
        }
      }`
    );

    expect(posts.errors).toBeUndefined();

    const username = posts.data?.posts.edges[0]?.node.user?.username;
    expect(username).toBeTruthy();

    const response = await client.query<{ user: User | null }>(
      `query UserByUsername($username: String!) {
        user(username: $username) {
          id
          name
          username
          headline
        }
      }`,
      { username }
    );

    expect(response.errors).toBeUndefined();
    expect(response.data?.user).not.toBeNull();

    const user = response.data!.user!;

    expect(user.id).toBeTruthy();
    expect(user.name.trim().length).toBeGreaterThan(0);
    expect(user.username).toBeTruthy();

    // Product Hunt may redact usernames in API responses.
    // Verify equality whenever the username is not redacted.
    if (user.username !== "[REDACTED]") {
      expect(user.username).toBe(username);
    }
  });
});
