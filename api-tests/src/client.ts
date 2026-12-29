import type { GraphQLResponse } from "./types";

const ENDPOINT = "https://api.producthunt.com/v2/api/graphql";
const REQUEST_TIMEOUT_MS = 15_000;

export class GraphQLClient {
  constructor(private readonly token: string) {
    if (!token || token === "your_developer_token_here") {
      throw new Error(
        "PRODUCTHUNT_TOKEN is missing or still the placeholder. " +
          "Get a developer token at https://www.producthunt.com/v2/oauth/applications"
      );
    }
  }

  async query<T>(
    query: string,
    variables?: Record<string, unknown>
  ): Promise<GraphQLResponse<T>> {
    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${this.token}`,
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown network error";
      return { errors: [{ message: `GraphQL request failed: ${message}` }] };
    }

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return {
        errors: [{ message: `HTTP ${response.status}: ${body.slice(0, 200) || response.statusText}` }],
      };
    }

    try {
      return (await response.json()) as GraphQLResponse<T>;
    } catch {
      return { errors: [{ message: "GraphQL endpoint returned a non-JSON response" }] };
    }
  }
}

export function createClientFromEnv(): GraphQLClient {
  return new GraphQLClient(process.env.PRODUCTHUNT_TOKEN ?? "");
}
