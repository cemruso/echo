import { tool } from "ai";
import { z } from "zod";

const INFLUENCERS_CLUB_API_KEY = process.env.INFLUENCERS_CLUB_API_KEY;
const API_BASE_URL = "https://api-dashboard.influencers.club/public";

export const checkCreatorPosts = tool({
  description:
    "Check the posts of a creator on a given social media platform (Instagram, TikTok) and return a list of posts that match the search criteria.",
  inputSchema: z.object({
    platform: z
      .enum(["instagram", "tiktok"])
      .describe("Social media platform to search on"),
    username: z
      .string()
      .describe("Creator username or handle to search for (without @ symbol)"),
    dateRange: z
      .object({
        startDate: z.string().describe("Start date of the date range"),
        endDate: z.string().describe("End date of the date range"),
      })
      .optional()
      .describe("Date range to search for posts"),
  }),
  execute: async ({ platform, username, dateRange }) => {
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

      if (!data || !data.result || !data.result[platform]) {
        // Extract relevant information from the API response
        return {
          error: `Creator @${username} not found on ${platform}.`,
        };
      }

      const profile = data.result[platform];
      const posts: any[] = [];
      for (const post of profile.post_data || []) {
        if (dateRange) {
          if (new Date(post.created_at) < new Date(dateRange.startDate)) {
            continue;
          }
          if (new Date(post.created_at) > new Date(dateRange.endDate)) {
            continue;
          }
        }
        posts.push(post);
      }

      return {
        posts,
      };
    } catch (error) {
      console.log(error instanceof Error ? error.message : "Unknown error");
      return {
        error: `Error checking creator posts: ${error instanceof Error ? error.message : "Unknown error"}`,
        posts: [],
      };
    }
  },
});
