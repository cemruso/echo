import { tool } from "ai";
import { z } from "zod";

const INFLUENCERS_CLUB_API_KEY = process.env.INFLUENCERS_CLUB_API_KEY;
const API_BASE_URL = "https://api-dashboard.influencers.club/public";

export const enrichCreator = tool({
  description:
    "Enrich creator profile data across multiple social media platforms (Instagram, TikTok, YouTube) by username or handle. Returns detailed profile information including follower count, bio, verification status, and up to 5 recent posts with engagement metrics.",
  inputSchema: z.object({
    platform: z
      .enum(["instagram", "tiktok", "youtube"])
      .describe("Social media platform to search on"),
    username: z
      .string()
      .describe("Creator username or handle to search for (without @ symbol)"),
  }),
  execute: async ({ platform, username }) => {
    if (!INFLUENCERS_CLUB_API_KEY) {
      return {
        error: "Influencers Club API key is not configured.",
      };
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/v1/creators/enrich/handle/raw/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${INFLUENCERS_CLUB_API_KEY}`,
          },
          body: JSON.stringify({
            platform,
            handle: username,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        return {
          error: `Failed to enrich creator data: ${response.status} ${response.statusText}. ${errorText}`,
        };
      }

      const data = await response.json();

      // Extract relevant information from the API response
      if (!data || !data.result || !data.result[platform]) {
        return {
          error: `Creator @${username} not found on ${platform}.`,
        };
      }

      const profile = data.result[platform];

      return profile;
    } catch (error) {
      return {
        error: `Error enriching creator data: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});
