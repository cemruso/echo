"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { InstagramGallery } from "@/components/instagram-gallery";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CreatorProfile } from "@/lib/types";

type CreatorProfileCardProps = {
  profile: CreatorProfile;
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

export function CreatorProfileCard({ profile }: CreatorProfileCardProps) {
  const profilePicture = profile.profile_picture_hd || profile.profile_picture;
  const hasValidProfilePicture =
    profilePicture &&
    typeof profilePicture === "string" &&
    profilePicture.trim();

  return (
    <Card className="w-full overflow-hidden pb-0">
      <CardHeader className="space-y-3">
        {/* Profile Header */}
        <div className="flex items-start gap-4">
          {/* Profile Picture */}
          {hasValidProfilePicture && (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-border">
              <Image
                alt={`${profile.username}'s profile`}
                className="object-cover"
                height={64}
                src={profilePicture as string}
                width={64}
              />
            </div>
          )}

          {/* Profile Info */}
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg">
                {profile.full_name || profile.username}
              </h3>
              {profile.is_verified && (
                <CheckCircle2 className="size-4 fill-blue-500 text-white" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <Link
                className="text-muted-foreground text-sm hover:underline"
                href={`https://instagram.com/${profile.username}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                @{profile.username}
              </Link>
              <ExternalLink className="size-3 text-muted-foreground" />
            </div>
            {/* Bio */}
            {profile.biography && (
              <p className="whitespace-pre-wrap text-sm">{profile.biography}</p>
            )}
          </div>

          {/* Metrics - Compact, to the right */}
          <div className="grid shrink-0 grid-cols-6 gap-2">
            <div className="col-span-2 text-center">
              <div className="font-bold text-base">
                {formatNumber(profile.media_count)}
              </div>
              <div className="text-muted-foreground text-xs">Posts</div>
            </div>
            <div className="col-span-2 text-center">
              <div className="font-bold text-base">
                {formatNumber(profile.follower_count)}
              </div>
              <div className="text-muted-foreground text-xs">Followers</div>
            </div>
            <div className="col-span-2 text-center">
              <div className="font-bold text-base">
                {formatNumber(profile.following_count)}
              </div>
              <div className="text-muted-foreground text-xs">Following</div>
            </div>
          </div>
        </div>

        {/* Links */}
        {profile.links_in_bio && profile.links_in_bio.length > 0 && (
          <div className="space-y-1">
            {profile.links_in_bio.map((link) => (
              <Link
                className="flex items-center gap-1 text-blue-600 text-sm hover:underline dark:text-blue-400"
                href={link}
                key={link}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ExternalLink className="size-3" />
                <span className="truncate">{link}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Account Type Badges */}
        <div className="flex flex-wrap gap-2">
          {profile.is_business_account && (
            <Badge className="text-xs" variant="outline">
              Business Account
            </Badge>
          )}
          {profile.is_private && (
            <Badge className="text-xs" variant="outline">
              Private Account
            </Badge>
          )}
        </div>
      </CardHeader>

      {/* Post Gallery */}
      {profile.post_data && profile.post_data.length > 0 && (
        <CardContent className="relative p-0">
          <InstagramGallery posts={profile.post_data} />
        </CardContent>
      )}
    </Card>
  );
}
