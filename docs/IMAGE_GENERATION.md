# Image Generation Feature

## Overview
AI-powered image generation integrated into the chatbot using Google's Gemini 2.5 Flash Image model via Vercel AI Gateway.

## Architecture

### Sub-Agent Pattern
Following the same pattern as `analyzeMedia`, the image generation uses a specialized sub-agent approach:
- **Orchestrator Agent**: The main chat LLM decides when to use image generation
- **Image Generation Sub-Agent**: Gemini 2.5 Flash Image model handles the actual image creation
- Communication happens through the `generateImage` tool

### Components

#### 1. Tool: `generate-image.ts`
**Location**: `lib/ai/tools/generate-image.ts`

**Features**:
- Text-to-image generation with detailed prompts
- Reference image support for style transfer/editing
- Configurable aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4)
- Generate multiple images (1-4) per request
- Automatic upload to Vercel Blob storage
- Public URL generation for persistent access

**Input Parameters**:
```typescript
{
  generation_prompt: string,        // Detailed image description
  reference_images?: Array<{        // Optional reference images
    url: string,
    purpose: string
  }>,
  aspect_ratio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4",
  num_images?: 1 | 2 | 3 | 4       // Number of images to generate
}
```

**Output**:
```typescript
{
  success: boolean,
  images: Array<{
    url: string,              // Vercel Blob URL
    filename: string,
    size: number,
    contentType: string
  }>,
  prompt: string,
  aspect_ratio: string,
  generation_time_ms: number,
  text_response?: string,     // AI's description of the image
  model: string
}
```

#### 2. UI Component: `generated-image.tsx`
**Location**: `components/generated-image.tsx`

**States**:
- **Loading**: Shows placeholder with animated spinner and timer
- **Success**: Displays generated images with zoom/download functionality
- **Error**: Shows error message

**Features**:
- Responsive grid layout (1-4 images)
- Click-to-zoom modal view
- Download/share functionality (mobile-aware)
- Generation time display
- Full keyboard accessibility (Enter/Space to zoom, Escape to close)
- Shows the generation prompt for context

#### 3. Timer Component: `stopwatch.tsx`
**Location**: `components/stopwatch.tsx`

Simple elapsed time counter that updates every 100ms during image generation.

### Integration Points

#### Message Rendering (`components/message.tsx`)
Added case for `tool-generateImage`:
```typescript
if (type === "tool-generateImage") {
  // Loading state: Show placeholder with timer
  // Success state: Display generated images
  // Error state: Show error message
}
```

#### API Route (`app/(chat)/api/chat/route.ts`)
- Added `generateImage` to imports
- Registered in `tools` object
- Added to `experimental_activeTools` array

#### Type Definitions (`lib/types.ts`)
- Added `generateImageTool` type
- Registered in `ChatTools` type union

## Usage Examples

### Simple Text-to-Image
```
User: "Generate an image of a sunset over mountains"
```

### With Style Reference
```
User: "Generate an image of a pond tortoise sleeping on a log, 
      using this image for style reference: [URL]"
```

### Multiple Images
```
User: "Generate 3 variations of a futuristic city skyline in 16:9 aspect ratio"
```

### With Detailed Prompt
```
User: "Create an image: photorealistic portrait, golden hour lighting,
      shallow depth of field, professional photography, 4:3 aspect ratio"
```

## AI Gateway Configuration

The tool uses `google/gemini-2.5-flash-image-preview` through Vercel AI Gateway with:
```typescript
providerOptions: {
  google: {
    responseModalities: ["TEXT", "IMAGE"]
  }
}
```

This enables both text descriptions and image outputs from the model.

## Storage

Generated images are stored in **Vercel Blob** with:
- Public access enabled
- PNG format
- Unique timestamp-based filenames
- Automatic content-type detection

## Performance

- Generation typically takes 3-10 seconds
- Real-time timer shows progress to users
- Smooth loading animations
- Images are cached after first load

## Accessibility

- Full keyboard navigation support
- Semantic HTML (buttons for interactive elements)
- ARIA roles where needed
- Screen reader friendly
- Focus management in modal views

## Error Handling

Comprehensive error handling for:
- Failed image generation
- Reference image fetch failures
- Blob storage upload errors
- Network timeouts
- Invalid parameters

All errors are logged server-side and user-friendly messages shown in UI.

## Future Enhancements

Potential improvements:
- Image editing capabilities (inpainting, outpainting)
- Style presets for common use cases
- Image history/gallery view
- Bulk generation
- Advanced parameters (seed, temperature, etc.)
- Integration with artifact system for image collections

