"use client";

import { Download, Share } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Stopwatch } from "./stopwatch";

type GeneratedImageState = "loading" | "success" | "error";

type GeneratedImageData = {
  url: string;
  filename: string;
  contentType: string;
};

type GeneratedImageProps = {
  state: GeneratedImageState;
  images?: GeneratedImageData[];
  prompt?: string;
  startTime?: number;
  generationTimeMs?: number;
  error?: string;
};

export function GeneratedImage({
  state,
  images,
  prompt,
  startTime,
  generationTimeMs,
  error,
}: GeneratedImageProps) {
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const handleImageClick = (url: string) => {
    setZoomedImage(url);
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Failed to download image:", err);
    }
  };

  const handleShare = async (url: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Generated Image",
          text: prompt || "Check out this AI-generated image!",
          url,
        });
      } catch (err) {
        console.error("Failed to share:", err);
      }
    } else {
      await handleDownload(url, "generated-image.png");
    }
  };

  if (state === "error") {
    return (
      <div className="h-[200px] w-full rounded-xl border bg-card">
        <div className="flex h-full flex-row">
          {/* Error Icon Thumbnail */}
          <div className="h-[200px] w-[140px] shrink-0">
            <div className="relative h-full w-full overflow-hidden rounded-l-lg border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30">
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  className="size-12 text-red-600 dark:text-red-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <title>Error</title>
                  <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Error Content */}
          <div className="flex h-full flex-1 flex-col justify-center gap-2 px-6 py-6">
            <p className="font-semibold text-red-600 dark:text-red-400">
              Image generation failed
            </p>
            {error && (
              <p className="text-red-700/80 text-sm dark:text-red-400/80">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div className="h-[200px] w-full rounded-xl border bg-card">
        <div className="flex h-full flex-row">
          {/* Loading Thumbnail */}
          <div className="h-[200px] w-[140px] shrink-0">
            <div className="relative h-full w-full overflow-hidden rounded-l-lg bg-muted/50">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            </div>
          </div>

          {/* Prompt Content */}
          <div className="flex h-full flex-1 flex-col justify-center gap-3 px-6 py-6">
            {prompt && (
              <div className="space-y-2">
                <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                  Generating
                </p>
                <p className="text-foreground leading-relaxed">{prompt}</p>
              </div>
            )}
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span className="text-sm">Generating image...</span>
            </div>
            {startTime && <Stopwatch startTime={startTime} />}
          </div>
        </div>
      </div>
    );
  }

  if (state === "success" && images?.length) {
    const firstImage = images[0];

    return (
      <>
        <div className="h-[200px] w-full rounded-xl border bg-card">
          <div className="flex h-full flex-row">
            {/* Image Thumbnail */}
            <div className="h-[200px] w-[140px] shrink-0">
              <button
                className="group relative h-full w-full overflow-hidden rounded-l-lg bg-muted/50"
                onClick={() => handleImageClick(firstImage.url)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleImageClick(firstImage.url);
                  }
                }}
                type="button"
              >
                {/* biome-ignore lint/performance/noImgElement: Dynamic blob URLs not supported by next/image */}
                {/* biome-ignore lint/nursery/useImageSize: Dynamic size in fixed container */}
                <img
                  alt="Generated artwork"
                  className="size-full object-cover transition-transform group-hover:scale-105"
                  src={firstImage.url}
                />
                <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />

                {/* Action Buttons Overlay */}
                <div className="absolute bottom-2 left-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    className="size-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(firstImage.url);
                    }}
                    size="icon"
                    variant="secondary"
                  >
                    <span className="sm:hidden">
                      <Share className="size-4" />
                    </span>
                    <span className="hidden sm:block">
                      <Download className="size-4" />
                    </span>
                  </Button>
                </div>

                {/* Generation Time Badge */}
                {generationTimeMs && (
                  <div className="absolute top-2 right-2 rounded-md bg-black/70 px-2 py-1 backdrop-blur-sm">
                    <span className="font-medium text-white/90 text-xs">
                      {(generationTimeMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                )}

                {/* Overlay Link for Full View */}
                <div className="absolute top-2 left-2 rounded-full bg-background/95 p-1.5 opacity-0 backdrop-blur-sm transition-opacity hover:bg-background group-hover:opacity-100">
                  <svg
                    className="size-3.5 text-foreground"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <title>View full size</title>
                    <path d="M15 3h6m0 0v6m0-6L10 14M9 3H5a2 2 0 00-2 2v4m0 10v-4m0 4a2 2 0 002 2h4m10-2v-4m0 4a2 2 0 01-2 2h-4" />
                  </svg>
                </div>
              </button>
            </div>

            {/* Prompt Content */}
            <div className="flex h-full flex-1 flex-col justify-center gap-3 px-6 py-6">
              {prompt && (
                <div className="space-y-2">
                  <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                    Prompt
                  </p>
                  <p className="line-clamp-4 text-foreground leading-relaxed">
                    {prompt}
                  </p>
                </div>
              )}
              {images.length > 1 && (
                <p className="text-muted-foreground text-sm">
                  {images.length} images generated
                </p>
              )}
            </div>
          </div>
        </div>

        {zoomedImage &&
          createPortal(
            <button
              className="fixed inset-0 z-50 flex min-h-dvh w-screen cursor-pointer items-center justify-center bg-black/90"
              onClick={() => setZoomedImage(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape" || e.key === "Enter") {
                  e.preventDefault();
                  setZoomedImage(null);
                }
              }}
              type="button"
            >
              {/* biome-ignore lint/performance/noImgElement: Dynamic blob URLs not supported by next/image */}
              {/* biome-ignore lint/nursery/useImageSize: Zoomed view with dynamic dimensions */}
              <img
                alt="Zoomed AI artwork"
                className="max-h-[90dvh] max-w-[90vw] object-contain"
                role="presentation"
                src={zoomedImage}
              />
            </button>,
            document.body
          )}
      </>
    );
  }

  return null;
}
