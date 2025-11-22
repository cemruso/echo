import { gateway } from "@ai-sdk/gateway";
import { put } from "@vercel/blob";
import { generateText, tool } from "ai";
import { z } from "zod";

export const generateImage = tool({
  description:
    "🎨 ADVANCED IMAGE GENERATION - Create stunning, high-quality images from text descriptions and optional reference images. Use this tool when users request image creation, photo generation, artwork, illustrations, or visual content. You can specify detailed prompts for precise results. Supports aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4), and can use reference images for style transfer or editing. The orchestrator agent delegates to a specialized image generation sub-agent that interprets your requirements and produces professional-grade visuals using Google's Gemini 2.5 Flash Image model.",
  inputSchema: z.object({
    generation_prompt: z
      .string()
      .describe(
        "Detailed description of the image to generate. Be specific about style, composition, colors, mood, lighting, and any other visual details you want."
      ),
    reference_images: z
      .array(
        z.object({
          url: z.string().describe("URL of the reference image"),
          purpose: z
            .string()
            .describe(
              "How this image should influence generation (e.g., 'style reference', 'composition guide', 'color palette', 'object to include')"
            ),
        })
      )
      .optional()
      .describe(
        "Optional array of reference images to guide generation. Can be used for style transfer, composition, or editing."
      ),
    aspect_ratio: z
      .enum(["1:1", "16:9", "9:16", "4:3", "3:4"])
      .optional()
      .default("1:1")
      .describe("Aspect ratio of the generated image. Default: 1:1 (square)"),
    num_images: z
      .number()
      .int()
      .min(1)
      .max(4)
      .optional()
      .default(1)
      .describe("Number of images to generate (1-4). Default: 1"),
  }),
  execute: async ({
    generation_prompt,
    reference_images,
    aspect_ratio = "1:1",
    num_images = 1,
  }) => {
    try {
      console.log(
        `[generateImage] Starting image generation with prompt: "${generation_prompt.substring(0, 100)}..."`
      );

      // Build reference image parts if provided
      // Fetch and convert images to binary data as required by AI SDK
      const referenceImageParts: Array<{
        type: "file";
        mediaType: string;
        data: Buffer;
      }> = [];

      if (reference_images?.length) {
        for (const ref of reference_images) {
          try {
            // Validate URL first
            new URL(ref.url);

            // Fetch the image data
            const imageResponse = await fetch(ref.url);
            if (!imageResponse.ok) {
              console.warn(
                `[generateImage] Failed to fetch reference image: ${ref.url} - ${imageResponse.statusText}`
              );
              continue;
            }

            const arrayBuffer = await imageResponse.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            // Get media type from response or infer from URL
            const mediaType =
              imageResponse.headers.get("content-type") || "image/jpeg";

            referenceImageParts.push({
              type: "file" as const,
              mediaType,
              data: buffer,
            });
            console.log(
              `[generateImage] Added reference image: ${ref.url} (${ref.purpose})`
            );
          } catch (error) {
            console.warn(
              `[generateImage] Failed to process reference image: ${ref.url}`,
              error
            );
          }
        }
      }

      // Build enhanced prompt with reference image context
      let enhancedPrompt = generation_prompt;
      if (reference_images?.length) {
        const refContext = reference_images
          .map((ref, idx) => `Image ${idx + 1}: ${ref.purpose}`)
          .join(". ");
        enhancedPrompt = `${generation_prompt}\n\nReference images: ${refContext}`;
      }

      // Generate image using Gemini 2.5 Flash Image via AI Gateway
      const startTime = Date.now();
      const model = gateway.languageModel(
        "google/gemini-2.5-flash-image-preview"
      );

      const result = await generateText({
        model,
        messages: [
          {
            role: "user",
            content: [
              ...referenceImageParts,
              {
                type: "text",
                text: `Generate ${num_images} high-quality image(s) with the following specifications:

Prompt: ${enhancedPrompt}
Aspect Ratio: ${aspect_ratio}

Create professional, detailed images that precisely match the description. Focus on quality, composition, and visual appeal.`,
              },
            ],
          },
        ],
        providerOptions: {
          google: {
            responseModalities: ["TEXT", "IMAGE"],
          },
        },
      });

      const elapsed = Date.now() - startTime;
      console.log(`[generateImage] Generation completed in ${elapsed}ms`);

      // Extract generated images from result
      const imageFiles = result.files?.filter((f) =>
        f.mediaType?.startsWith("image/")
      );

      if (!imageFiles || imageFiles.length === 0) {
        throw new Error("No images were generated. Please try again.");
      }

      console.log(`[generateImage] Generated ${imageFiles.length} image(s)`);

      // Upload images to Vercel Blob
      const uploadedImages: Array<{
        url: string;
        filename: string;
        size: number;
        contentType: string;
      }> = [];
      for (const [index, file] of imageFiles.entries()) {
        const timestamp = Date.now();
        const filename = `generated-image-${timestamp}-${index}.png`;

        try {
          const blob = await put(filename, Buffer.from(file.uint8Array), {
            access: "public",
            contentType: file.mediaType || "image/png",
          });

          uploadedImages.push({
            url: blob.url,
            filename,
            size: file.uint8Array.length,
            contentType: file.mediaType || "image/png",
          });

          console.log(`[generateImage] Uploaded image to Blob: ${blob.url}`);
        } catch (error) {
          console.error(
            `[generateImage] Failed to upload image ${index}:`,
            error
          );
        }
      }

      if (uploadedImages.length === 0) {
        throw new Error("Failed to upload generated images. Please try again.");
      }

      return {
        success: true,
        images: uploadedImages,
        prompt: generation_prompt,
        aspect_ratio,
        generation_time_ms: elapsed,
        text_response: result.text || undefined,
        model: "google/gemini-2.5-flash-image-preview",
      };
    } catch (error) {
      console.error("[generateImage] Error:", error);
      return {
        success: false,
        error: `Failed to generate image: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  },
});
