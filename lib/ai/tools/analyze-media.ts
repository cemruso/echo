import { GoogleGenAI } from "@google/genai";
import { tool } from "ai";
import { z } from "zod";

export const analyzeMedia = tool({
  description:
    "🎯 YOUR PRIMARY TOOL FOR CONTENT ANALYSIS - Extract intelligence from images and videos using advanced AI vision. YOU CAN SEE AND HEAR INSIDE MEDIA. Use this tool whenever users ask about creator content, what they post, or want video transcription. Capabilities: transcribe spoken words from videos/reels, extract visible text from images (overlays/captions/signs), identify brands/logos/products, detect people/objects/scenes, analyze visual style/quality/aesthetics, assess emotions/tone/authenticity, recognize entities, and understand semantic meaning of visual content. ALWAYS use when analyzing what creators actually post.",
  inputSchema: z.object({
    media_url: z.string().describe("URL of the image or video to analyze"),
    media_type: z
      .enum(["image", "video"])
      .describe("Type of media: 'image' or 'video'"),
    analysis_prompt: z
      .string()
      .describe(
        "Specific task to perform: what to extract, identify, transcribe, or analyze from the media"
      ),
  }),
  execute: async ({ media_url, media_type, analysis_prompt }) => {
    try {
      const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

      if (!GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not configured");
      }

      // Fetch the media and convert to base64
      const mediaResponse = await fetch(media_url);
      if (!mediaResponse.ok) {
        throw new Error(`Failed to fetch media: ${mediaResponse.statusText}`);
      }

      const arrayBuffer = await mediaResponse.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString("base64");

      // Get the mime type from response headers or infer from media_type
      let contentType = mediaResponse.headers.get("content-type");

      // Fallback to default mime types if not provided
      if (!contentType) {
        contentType = media_type === "video" ? "video/mp4" : "image/jpeg";
      }

      const ai = new GoogleGenAI({ vertexai: false, apiKey: GEMINI_API_KEY });

      // Use gemini-2.0-flash-exp for video support or gemini-2.5-flash for images
      const model = "gemini-3-pro-preview";

      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: contentType,
                  data: base64Data,
                },
              },
              {
                text: analysis_prompt,
              },
            ],
          },
        ],
      });

      console.debug("Media analysis response:", response.text);

      return {
        success: true,
        media_url,
        media_type,
        analysis: response.text,
        content_type: contentType,
      };
    } catch (error) {
      console.error("Error analyzing media:", error);
      return {
        success: false,
        error: `Error analyzing media: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  },
});
