"use client";

import Image from "next/image";
import { sanitizeText } from "@/lib/utils";
import { Response } from "./elements/response";
import { Card } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

type AnalyzeMediaProps = {
  state:
    | "input-available"
    | "input-streaming"
    | "output-available"
    | "output-error";
  input?: {
    media_url?: string;
    media_type?: "image" | "video";
    analysis_prompt?: string;
  };
  output?: {
    success?: boolean;
    analysis?: string;
    error?: string;
    content_type?: string;
  };
};

export const AnalyzeMedia = ({ state, input, output }: AnalyzeMediaProps) => {
  return (
    <div className="relative flex gap-6">
      {/* Sticky Media Thumbnail */}

      {/* Main Content */}
      <Card className="h-[200px] w-full rounded-xl">
        <div className="flex flex-row">
          {/* Media Thumbnail */}
          <div className="h-[200px] w-[140px] shrink-0">
            {input?.media_url &&
              typeof input.media_url === "string" &&
              input.media_url.trim() && (
                <div className="group relative h-full w-full overflow-hidden rounded-l-lg border bg-muted/50">
                  {input.media_type === "video" ? (
                    <video
                      className="h-full w-full object-cover"
                      controls
                      src={input.media_url}
                    >
                      <track kind="captions" />
                    </video>
                  ) : (
                    <Image
                      alt="Media to analyze"
                      className="object-cover"
                      fill
                      placeholder="empty"
                      src={input.media_url}
                    />
                  )}
                  {/* Overlay Link */}
                  <a
                    className="absolute top-2 right-2 rounded-full bg-background/95 p-1.5 opacity-0 backdrop-blur-sm transition-opacity hover:bg-background group-hover:opacity-100"
                    href={input.media_url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <svg
                      className="size-3.5 text-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <title>Open media</title>
                      <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              )}
          </div>
          {/* Prompt Section */}
          {/* {input?.analysis_prompt && (
            <div className="border-b bg-muted/30 px-6 py-5">
              <div className="flex items-start gap-4">
                <div className="mt-0.5 shrink-0">
                  <svg
                    className="size-5 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <title>Prompt</title>
                    <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">
                    Prompt
                  </p>
                  <p className="wrap-break-word text-foreground leading-relaxed">
                    {input.analysis_prompt}
                  </p>
                </div>
              </div>
            </div>
          )} */}

          {/* Analysis Result */}
          <div className="h-full max-h-[200px] w-full overflow-y-scroll px-6 py-6">
            {/* Loading State */}
            {(state === "input-available" || state === "input-streaming") && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span className="text-sm">
                    Analyzing {input?.media_type}...
                  </span>
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[95%]" />
                  <Skeleton className="h-4 w-[85%]" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[75%]" />
                  <Skeleton className="h-4 w-[90%]" />
                  <Skeleton className="h-4 w-[80%]" />
                </div>
              </div>
            )}

            {/* Success Output */}
            {state === "output-available" && output?.success && (
              <div className="prose prose-base wrap-break-word dark:prose-invert max-w-none leading-relaxed">
                <Response>{sanitizeText(output.analysis || "")}</Response>
              </div>
            )}

            {/* Error Output */}
            {state === "output-available" && !output?.success && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                <div className="flex items-start gap-3">
                  <div className="shrink-0">
                    <svg
                      className="size-5 text-red-600 dark:text-red-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <title>Error</title>
                      <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-red-600 dark:text-red-400">
                      Analysis Failed
                    </p>
                    <p className="mt-1 text-red-700/80 text-sm dark:text-red-400/80">
                      {output?.error || "Unknown error occurred"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
