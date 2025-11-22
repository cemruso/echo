import Link from "next/link";
import type React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Creator = {
  userId: string;
  username: string;
  fullName: string;
  followers: number;
  engagementRate: number;
  profilePictureUrl: string;
};

type CreatorsTableProps = {
  creators: Creator[];
  total?: number;
};

function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
}

export function CreatorsTable({ creators, total }: CreatorsTableProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Creator</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead className="text-right">Followers</TableHead>
              <TableHead className="text-right">Engagement</TableHead>
              <TableHead className="text-right">Profile</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creators.map((creator) => (
              <TableRow key={creator.userId}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
                      <img
                        alt={`${creator.username}'s profile`}
                        className="size-full object-cover"
                        src={creator.profilePictureUrl}
                      />
                    </div>
                    <span className="font-medium">@{creator.username}</span>
                  </div>
                </TableCell>
                <TableCell>{creator.fullName}</TableCell>
                <TableCell className="text-right">
                  {formatNumber(creator.followers)}
                </TableCell>
                <TableCell className="text-right">
                  {creator.engagementRate.toFixed(2)}%
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    className="text-blue-600 hover:underline dark:text-blue-400"
                    href={`https://instagram.com/${creator.username}`}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    View Profile
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {total !== undefined && (
        <div className="px-4 pb-2 text-muted-foreground text-sm">
          Found {formatNumber(total)} creators
        </div>
      )}
    </div>
  );
}

