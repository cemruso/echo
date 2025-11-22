"use client";

import { Globe, Search } from "lucide-react";
import Image from "next/image";
import { Badge } from "./ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

type WebSearchSource = {
  type: string;
  url: string;
};

type WebSearchProps = {
  state:
    | "input-available"
    | "input-streaming"
    | "output-available"
    | "output-error";
  input?: {
    query?: string;
    search_query?: string;
  };
  output?: {
    action?: {
      type: string;
      query: string;
    };
    sources?: WebSearchSource[];
    error?: string;
  };
};

const PATH_CLEANUP_REGEX = /^\/|\/$/g;
const FILE_EXT_REGEX = /\.(html|htm|php|asp|aspx)$/i;
const SEPARATOR_REGEX = /[-_]/g;

const extractDomain = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace("www.", "");
  } catch {
    return url;
  }
};

const extractPageTitle = (url: string): string => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    // Remove leading/trailing slashes and file extensions
    const cleanPath = pathname
      .replace(PATH_CLEANUP_REGEX, "")
      .replace(FILE_EXT_REGEX, "");

    // Split by slashes and get the last meaningful segment
    const segments = cleanPath.split("/").filter(Boolean);
    const lastSegment = segments.at(-1) || urlObj.hostname;

    // Convert hyphens/underscores to spaces and capitalize
    return lastSegment
      .replace(SEPARATOR_REGEX, " ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  } catch {
    return url;
  }
};

const getFaviconUrl = (url: string): string => {
  const domain = extractDomain(url);
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
};

export const WebSearch = ({ state, input, output }: WebSearchProps) => {
  const query =
    input?.query || input?.search_query || output?.action?.query || "";
  const sources = output?.sources || [];
  const isLoading = state === "input-available" || state === "input-streaming";

  return (
    <div className="not-prose mb-4 overflow-hidden rounded-lg border">
      {/* Header */}
      <div className="flex items-center gap-2 border-b bg-muted/30 px-4 py-3">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        {isLoading ? (
          <span className="text-muted-foreground text-sm">
            Searching the web...
          </span>
        ) : query ? (
          <span className="text-foreground text-sm">
            <span className="text-muted-foreground">Searched:</span> "{query}"
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">Web Search</span>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <span>Finding sources...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {output?.error && (
        <div className="p-4">
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm dark:border-red-800 dark:bg-red-950/50">
            <p className="font-medium text-red-600 dark:text-red-400">Error</p>
            <p className="mt-1 text-red-600/80 text-xs dark:text-red-400/80">
              {output.error}
            </p>
          </div>
        </div>
      )}

      {/* Sources */}
      {state === "output-available" && sources.length > 0 && (
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Sources
            </h4>
            <Badge className="text-xs" variant="secondary">
              {sources.length}
            </Badge>
          </div>
          <TooltipProvider>
            <div className="flex flex-wrap gap-2">
              {sources
                .filter(
                  (source) => source?.url && typeof source.url === "string"
                )
                .map((source) => {
                  const domain = extractDomain(source.url);
                  const title = extractPageTitle(source.url);
                  const faviconUrl = getFaviconUrl(source.url);

                  return (
                    <Tooltip key={source.url}>
                      <TooltipTrigger asChild>
                        <a
                          className="group"
                          href={source.url}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          <Badge
                            className="flex items-center gap-1.5 pr-2 transition-colors hover:bg-primary hover:text-primary-foreground"
                            variant="outline"
                          >
                            <div className="relative size-3.5 shrink-0">
                              <Image
                                alt=""
                                className="rounded-sm"
                                fill
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  target.style.display = "none";
                                }}
                                src={faviconUrl}
                                unoptimized
                              />
                              <Globe className="size-3.5 text-muted-foreground" />
                            </div>
                            <span className="max-w-[200px] truncate">
                              {domain}
                            </span>
                          </Badge>
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">{title}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
            </div>
          </TooltipProvider>
        </div>
      )}
    </div>
  );
};
