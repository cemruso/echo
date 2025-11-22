import { GoogleGenAI } from "@google/genai";
import { tool } from "ai";
import { z } from "zod";

export const analyzeImage = tool({
  description:
    "Check the image on a given URL and return a description of the image.",
  inputSchema: z.object({
    imageUrl: z.string().describe("URL of the image to analyze"),
    prompt: z
      .string()
      .describe("Prompt to give to the image analysis model to use."),
  }),
  execute: async ({ imageUrl, prompt }) => {
    try {
      const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

      // Fetch the image and convert to base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image: ${imageResponse.statusText}`);
      }

      const arrayBuffer = await imageResponse.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString("base64");

      // Get the mime type from response headers or default to jpeg
      const contentType =
        imageResponse.headers.get("content-type") || "image/jpeg";

      const ai = new GoogleGenAI({ vertexai: false, apiKey: GEMINI_API_KEY });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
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
                text: prompt,
              },
            ],
          },
        ],
      });

      console.debug(response.text);
      return {
        imageAnalysis: response.text,
      };
    } catch (error) {
      console.error("Error analyzing image:", error);
      return {
        imageAnalysis: `Error analyzing image: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  },
});
