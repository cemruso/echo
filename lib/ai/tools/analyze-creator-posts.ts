import { tool } from "ai";
import { z } from "zod";

const INFLUENCERS_CLUB_API_KEY = process.env.INFLUENCERS_CLUB_API_KEY;
const API_BASE_URL = "https://api-dashboard.influencers.club/public";

export const analyzeCreatorPosts = tool({
  description:
    "Analyze creator posts data across multiple social media platforms (Instagram, TikTok) by post IDs. Returns detailed posts information including engagement metrics, views, likes, comments, shares, and saves for each post.",
  inputSchema: z.object({
    platform: z
      .enum(["instagram", "tiktok"])
      .describe("Social media platform to search on"),
    postIds: z
      .array(z.string())
      .describe(
        "List of post IDs to analyze (e.g. post_id from Instagram or TikTok)"
      ),
  }),
  execute: async ({ platform, postIds }) => {
    if (!INFLUENCERS_CLUB_API_KEY) {
      return {
        error: "Influencers Club API key is not configured.",
      };
    }

    if (!postIds || postIds.length === 0) {
      return {
        error: "No post IDs provided.",
        posts: [],
      };
    }

    try {
      // Fetch posts data with engagement metrics for each post ID
      const postResults = await Promise.all(
        postIds.map(async (postId) => {
          try {
            const response = await fetch(
              `${API_BASE_URL}/v1/creators/content/details/`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${INFLUENCERS_CLUB_API_KEY}`,
                },
                body: JSON.stringify({
                  platform,
                  content_type: "data",
                  post_id: postId,
                }),
              }
            );

            if (!response.ok) {
              const errorText = await response.text();
              return {
                error: `Failed to fetch post ${postId}: ${response.status} ${response.statusText}. ${errorText}`,
                postId,
              };
            }

            const data = await response.json();

            // Extract post data from the API response
            if (!data || !data.result) {
              return {
                error: `Invalid response format for post ${postId}`,
                postId,
              };
            }

            const post = data.result;
            const metrics = post.metrics || {};
            const caption = post.caption || {};

            // Build Instagram URL from shortcode if available
            const postUrl = post.code
              ? `https://www.instagram.com/p/${post.code}/`
              : null;

            // Get thumbnail URL from various possible locations
            const thumbnailUrl =
              post.thumbnail_url_original ||
              post.thumbnail_url ||
              post.image_versions?.items?.[0]?.url_original ||
              null;

            // Calculate engagement rate if we have follower count
            // Note: follower count might come from user profile, not post data
            const likeCount = metrics.like_count || 0;
            const commentCount = metrics.comment_count || 0;
            const saveCount = metrics.save_count || 0;
            const shareCount = metrics.share_count || 0;
            const viewCount = metrics.view_count || metrics.play_count || 0;

            return {
              postId: post.id || post.pk || postId,
              shortcode: post.code || null,
              url: postUrl,
              caption: caption.text || "",
              captionTranslation: caption.text_translation || null,
              hashtags: caption.hashtags || [],
              mentions: caption.mentions || [],
              createdAt: post.taken_at || post.taken_at_ts || null,
              createdAtDate: post.taken_at_date || null,
              likes: likeCount,
              comments: commentCount,
              shares: shareCount,
              saves: saveCount,
              views: viewCount,
              isVideo: post.is_video || false,
              mediaType: post.media_type || post.product_type || null,
              thumbnailUrl,
              carouselMediaCount: post.carousel_media_count || 0,
              carouselMediaIds: post.carousel_media_ids || [],
              metrics: {
                likeCount,
                commentCount,
                saveCount,
                shareCount,
                viewCount,
              },
              creditsCost: data.credits_cost || null,
            };
          } catch (error) {
            return {
              error: `Error fetching post ${postId}: ${error instanceof Error ? error.message : "Unknown error"}`,
              postId,
            };
          }
        })
      );

      // Separate successful posts from errors
      const successfulPosts = postResults.filter((result) => !result.error);
      const errors = postResults.filter((result) => result.error);

      return {
        posts: successfulPosts,
        total: successfulPosts.length,
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      return {
        error: `Error analyzing posts: ${error instanceof Error ? error.message : "Unknown error"}`,
        posts: [],
      };
    }
  },
});
