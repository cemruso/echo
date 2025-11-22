"use client";

import {
  BookmarkIcon,
  EyeIcon,
  HeartIcon,
  ImageIcon,
  MessageCircleIcon,
  ShareIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type CreatorPost = {
  postId: string;
  shortcode: string | null;
  url: string;
  caption: string;
  captionTranslation: string | null;
  hashtags: string[];
  mentions: string[];
  createdAt: string | null;
  createdAtDate: string | null;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  views: number;
  isVideo: boolean;
  mediaType: string | null;
  thumbnailUrl: string;
  carouselMediaCount: number;
  carouselMediaIds: string[];
  metrics: {
    likeCount: number;
    commentCount: number;
    saveCount: number;
    shareCount: number;
    viewCount: number;
  };
  creditsCost: number | null;
};

type CreatorPostsListProps = {
  posts: CreatorPost[];
};

function formatNumber(num: number | undefined): string {
  if (num === undefined || num === null || num === 0) {
    return "0";
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toLocaleString();
}

function formatDate(dateString: string | null): string {
  if (!dateString) {
    return "";
  }

  try {
    const timestamp = Number(dateString);
    const date = Number.isNaN(timestamp)
      ? new Date(dateString)
      : new Date(timestamp * 1000);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function CreatorPostsList({ posts }: CreatorPostsListProps) {
  if (!posts || posts.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm">
        No posts found
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {posts.map((post) => {
        const hasCaption = post.caption?.trim();
        const displayCaption = hasCaption
          ? post.caption.length > 100
            ? `${post.caption.slice(0, 100)}...`
            : post.caption
          : "";
        const postDate = formatDate(post.createdAtDate || post.createdAt);

        return (
          <Card key={post.postId}>
            <div className="flex gap-4 p-4">
              {/* Media Preview */}
              <Link
                className="relative size-24 shrink-0 overflow-hidden rounded-md bg-muted"
                href={post.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {post.thumbnailUrl ? (
                  <Image
                    alt={displayCaption || "Post"}
                    className="object-cover"
                    fill
                    src={post.thumbnailUrl}
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <ImageIcon className="size-8 text-muted-foreground" />
                  </div>
                )}

                {post.carouselMediaCount > 0 && (
                  <div className="absolute top-1 right-1">
                    <Badge
                      className="h-5 gap-0.5 px-1.5 text-xs"
                      variant="secondary"
                    >
                      <ImageIcon className="size-3" />
                      {post.carouselMediaCount}
                    </Badge>
                  </div>
                )}
              </Link>

              {/* Post Info */}
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                {/* Caption and Date */}
                <div className="space-y-1">
                  {displayCaption && (
                    <Link
                      className="line-clamp-2 text-sm hover:underline"
                      href={post.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {displayCaption}
                    </Link>
                  )}
                  {postDate && (
                    <div className="text-muted-foreground text-xs">
                      {postDate}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <HeartIcon className="size-4 text-muted-foreground" />
                    <span className="font-medium">
                      {formatNumber(post.likes)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircleIcon className="size-4 text-muted-foreground" />
                    <span className="font-medium">
                      {formatNumber(post.comments)}
                    </span>
                  </div>
                  {post.views > 0 && (
                    <div className="flex items-center gap-1">
                      <EyeIcon className="size-4 text-muted-foreground" />
                      <span className="font-medium">
                        {formatNumber(post.views)}
                      </span>
                    </div>
                  )}
                  {post.saves > 0 && (
                    <div className="flex items-center gap-1">
                      <BookmarkIcon className="size-4 text-muted-foreground" />
                      <span className="font-medium">
                        {formatNumber(post.saves)}
                      </span>
                    </div>
                  )}
                  {post.shares > 0 && (
                    <div className="flex items-center gap-1">
                      <ShareIcon className="size-4 text-muted-foreground" />
                      <span className="font-medium">
                        {formatNumber(post.shares)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {post.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.hashtags.slice(0, 4).map((tag) => (
                      <Badge className="text-xs" key={tag} variant="secondary">
                        #{tag}
                      </Badge>
                    ))}
                    {post.hashtags.length > 4 && (
                      <Badge className="text-xs" variant="secondary">
                        +{post.hashtags.length - 4}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        );
      })}

      <div className="pt-2 text-center text-muted-foreground text-xs">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </div>
    </div>
  );
}
