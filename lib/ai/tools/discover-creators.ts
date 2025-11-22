import { tool } from "ai";
import { z } from "zod";

const INFLUENCERS_CLUB_API_KEY = process.env.INFLUENCERS_CLUB_API_KEY;
const API_BASE_URL = "https://api-dashboard.influencers.club/public";

export const discoverCreators = tool({
  description:
    "Discover creators across multiple social media platforms (Instagram, TikTok) using filters like keywords, follower range, engagement rate, and audience location. Returns a list of creators matching the search criteria with their profile information.",
  inputSchema: z.object({
    platform: z
      .enum(["instagram", "tiktok"])
      .describe("Social media platform to search on"),
    keywords: z
      .string()
      .optional()
      .describe("Keywords to search for in creator profiles, bios, or content"),
    minFollowers: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Minimum follower count filter"),
    maxFollowers: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Maximum follower count filter"),
    minEngagementRate: z
      .number()
      .min(0)
      .max(100)
      .optional()
      .describe("Minimum engagement rate percentage (0-100)"),
    location: z
      .array(z.string())
      .optional()
      .describe(
        "Array of location filters (city names, country names, or location identifiers)"
      ),
    brands: z
      .array(z.string())
      .optional()
      .describe("Discover creators who tagged specific brands in their posts"),
    keywordsInBio: z
      .array(z.string())
      .optional()
      .describe("Discover creators with certain keywords in bio"),
    keywordsInCaptions: z
      .array(z.string())
      .optional()
      .describe("Discover creators with specific keywords in captions"),
    similarTo: z
      .array(z.string())
      .optional()
      .describe("Discover creators who are similar to a given example creator"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(100)
      .optional()
      .default(20)
      .describe("Maximum number of creators to return (1-100, default: 20)"),
  }),
  execute: async ({
    platform,
    keywords,
    minFollowers,
    maxFollowers,
    minEngagementRate,
    location,
    brands,
    keywordsInBio,
    keywordsInCaptions,
    similarTo,
    limit = 20,
  }) => {
    if (!INFLUENCERS_CLUB_API_KEY) {
      return {
        error: "Influencers Club API key is not configured.",
      };
    }

    try {
      const filters: Record<string, unknown> = {};

      if (keywords) {
        filters.ai_search = keywords;
      }
      if (minFollowers !== undefined || maxFollowers !== undefined) {
        filters.number_of_followers = {
          min: minFollowers ?? null,
          max: maxFollowers ?? null,
        };
      }
      if (minEngagementRate !== undefined) {
        filters.engagement_percent = {
          min: minEngagementRate,
          max: null,
        };
      }
      if (location && location.length > 0) {
        filters.location = location;
      }
      if (brands && brands.length > 0) {
        filters.brands = brands;
      }
      if (keywordsInBio && keywordsInBio.length > 0) {
        filters.keywords_in_bio = keywordsInBio;
      }
      if (keywordsInCaptions && keywordsInCaptions.length > 0) {
        filters.keywords_in_captions = keywordsInCaptions;
      }
      if (similarTo && similarTo.length > 0) {
        filters.similar_to = similarTo;
      }

      const requestBody: Record<string, unknown> = {
        platform,
        paging: {
          limit: limit ?? null,
        },
        sort: {
          sort_by: "relevancy",
          sort_order: "desc",
        },
        filters,
      };

      const response = await fetch(`${API_BASE_URL}/v1/discovery/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${INFLUENCERS_CLUB_API_KEY}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          error: `Failed to discover creators: ${response.status} ${response.statusText}. ${errorText}`,
        };
      }

      const data = await response.json();

      // Extract relevant information from the API response
      if (!data || !data.accounts || !Array.isArray(data.accounts)) {
        return {
          error: "Invalid response format from discovery API.",
          creators: [],
        };
      }

      const creators = data.accounts.map((account: any) => {
        const profile = account.profile || {};
        return {
          userId: account.user_id,
          username: profile.username,
          fullName: profile.full_name,
          followers: profile.followers,
          engagementRate: profile.engagement_percent,
          profilePictureUrl: profile.picture,
        };
      });

      return {
        total: data.total ?? creators.length,
        creators,
      };
    } catch (error) {
      console.log(error instanceof Error ? error.message : "Unknown error");
      return {
        error: `Error discovering creators: ${error instanceof Error ? error.message : "Unknown error"}`,
        creators: [],
      };
    }
  },
});
