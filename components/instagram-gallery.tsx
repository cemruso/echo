"use client";

import { Heart, MessageCircle, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CreatorProfilePost } from "@/lib/types";

type InstagramGalleryProps = {
  posts: CreatorProfilePost[];
};

function formatNumber(num: number | undefined): string {
  if (num === undefined || num === null) {
    return "0";
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

export function InstagramGallery({ posts }: InstagramGalleryProps) {
  const [hoveredPost, setHoveredPost] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const displayedPosts = showAll ? posts : posts.slice(0, 4);
  const hasMore = posts.length > 4;

  return (
    <div className="relative space-y-4">
      <div className="grid grid-cols-4 gap-1">
        {displayedPosts.map((post) => {
          // Handle both Instagram (media array) and TikTok (media object) formats
          const mediaArray = Array.isArray(post.media)
            ? post.media
            : [post.media];

          // For carousels, prefer the first image as thumbnail; otherwise use first media
          const thumbnailMedia = post.is_carousel
            ? mediaArray.find((m) => m.type === "image") || mediaArray[0]
            : mediaArray[0];
          const isVideo = thumbnailMedia?.type === "video";

          return (
            <Link
              className="group relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800"
              href={post.post_url}
              key={post.post_id}
              onBlur={() => setHoveredPost(null)}
              onFocus={() => setHoveredPost(post.post_id)}
              onMouseEnter={() => setHoveredPost(post.post_id)}
              onMouseLeave={() => setHoveredPost(null)}
              rel="noopener noreferrer"
              target="_blank"
            >
              {/* Media */}
              {thumbnailMedia &&
                (isVideo ? (
                  <div className="relative size-full">
                    <video
                      className="size-full object-cover"
                      muted
                      playsInline
                      preload="metadata"
                      src={thumbnailMedia.url}
                    />
                    {!post.is_carousel && (
                      <div className="absolute top-2 right-2">
                        <Play className="size-5 fill-white text-white drop-shadow-lg" />
                      </div>
                    )}
                  </div>
                ) : (
                  <Image
                    alt={post.caption?.slice(0, 100) || "Instagram post"}
                    className="object-cover"
                    fill
                    src={thumbnailMedia.url}
                  />
                ))}

              {/* Hover Overlay */}
              <div
                className={`absolute inset-0 flex items-center justify-center gap-6 bg-black/50 transition-opacity ${
                  hoveredPost === post.post_id
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 group-focus:opacity-100"
                }`}
              >
                <div className="flex items-center gap-2 text-white">
                  <Heart className="size-6 fill-white" />
                  <span className="font-semibold text-lg">
                    {formatNumber(
                      (post.engagement as any).likes ||
                        (post.engagement as any).like_count
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <MessageCircle className="size-6 fill-white" />
                  <span className="font-semibold text-lg">
                    {formatNumber(
                      (post.engagement as any).comments ||
                        (post.engagement as any).comment_count
                    )}
                  </span>
                </div>
              </div>

              {/* Carousel Indicator */}
              {post.is_carousel && (
                <div className="absolute top-2 left-2 z-10">
                  <svg
                    className="size-5 fill-white drop-shadow-lg"
                    viewBox="0 0 24 24"
                  >
                    <title>Multiple images</title>
                    <path d="M22 8v12a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h12a2 2 0 012 2zm-2 0H8v12h12V8zM4 18H2V4a2 2 0 012-2h14v2H4v14z" />
                  </svg>
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {hasMore && !showAll && (
        <div className="-translate-x-1/2 absolute bottom-0 left-1/2 flex justify-center">
          <Button onClick={() => setShowAll(true)} size="sm" variant="outline">
            Show More
          </Button>
        </div>
      )}
    </div>
  );
}
