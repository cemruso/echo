import type { InferUITool, UIMessage } from "ai";
import { z } from "zod";
import type { ArtifactKind } from "@/components/artifact";
import type { analyzeCreatorPosts } from "./ai/tools/analyze-creator-posts";
import type { analyzeCreatorProfile } from "./ai/tools/analyze-creator-profile";
import type { analyzeImage } from "./ai/tools/analyze-image";
import type { analyzeMedia } from "./ai/tools/analyze-media";
import type { checkCreatorPosts } from "./ai/tools/check-creator-posts";
import type { createDocument } from "./ai/tools/create-document";
import type { discoverCreators } from "./ai/tools/discover-creators";
import type { enrichCreator } from "./ai/tools/enrich-creator";
import type { generateImage } from "./ai/tools/generate-image";
import type { requestSuggestions } from "./ai/tools/request-suggestions";
import type { updateDocument } from "./ai/tools/update-document";
import type { Suggestion } from "./db/schema";
import type { AppUsage } from "./usage";

export type DataPart = { type: "append-message"; message: string };

export const messageMetadataSchema = z.object({
  createdAt: z.string(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;

type createDocumentTool = InferUITool<ReturnType<typeof createDocument>>;
type updateDocumentTool = InferUITool<ReturnType<typeof updateDocument>>;
type requestSuggestionsTool = InferUITool<
  ReturnType<typeof requestSuggestions>
>;
type analyzeImageTool = InferUITool<typeof analyzeImage>;
type analyzeMediaTool = InferUITool<typeof analyzeMedia>;
type discoverCreatorsTool = InferUITool<typeof discoverCreators>;
type enrichCreatorTool = InferUITool<typeof enrichCreator>;
type checkCreatorPostsTool = InferUITool<typeof checkCreatorPosts>;
type analyzeCreatorProfileTool = InferUITool<typeof analyzeCreatorProfile>;
type analyzeCreatorPostsTool = InferUITool<typeof analyzeCreatorPosts>;
type generateImageTool = InferUITool<typeof generateImage>;

export type ChatTools = {
  createDocument: createDocumentTool;
  updateDocument: updateDocumentTool;
  requestSuggestions: requestSuggestionsTool;
  analyzeImage: analyzeImageTool;
  analyzeMedia: analyzeMediaTool;
  discoverCreators: discoverCreatorsTool;
  enrichCreator: enrichCreatorTool;
  checkCreatorPosts: checkCreatorPostsTool;
  analyzeCreatorProfile: analyzeCreatorProfileTool;
  analyzeCreatorPosts: analyzeCreatorPostsTool;
  generateImage: generateImageTool;
  web_search_preview: any;
};

export type CustomUIDataTypes = {
  textDelta: string;
  imageDelta: string;
  sheetDelta: string;
  codeDelta: string;
  suggestion: Suggestion;
  appendMessage: string;
  id: string;
  title: string;
  kind: ArtifactKind;
  clear: null;
  finish: null;
  usage: AppUsage;
};

export type ChatMessage = UIMessage<
  MessageMetadata,
  CustomUIDataTypes,
  ChatTools
>;

export type Attachment = {
  name: string;
  url: string;
  contentType: string;
};

// Creator Profile Types
export type CreatorProfileMedia = {
  media_id: string;
  type: "video" | "image";
  url: string;
  video_duration?: number;
};

export type CreatorProfilePost = {
  post_id: string;
  created_at: string;
  caption: string;
  hashtags: string[];
  post_url: string;
  media: CreatorProfileMedia[] | CreatorProfileMedia; // Support both array and single object
  is_carousel?: boolean;
  tagged_users?: string[];
  mentions?: string[];
  engagement: {
    // Instagram format
    likes?: number;
    comments?: number;
    // TikTok format
    like_count?: number;
    comment_count?: number;
    view_count?: number;
    share_count?: number;
    download_count?: number;
  };
  location?: {
    name: string;
  };
  user?: {
    username: string;
    is_verified: boolean;
    profile_pic_url?: string;
  };
  sound?: {
    sound_name: string;
    sound_url: string;
  };
};

export type CreatorProfile = {
  userid?: string;
  exists?: boolean;
  username: string;
  has_profile_pic?: boolean;
  profile_picture?: string;
  profile_picture_hd?: string;
  biography?: string;
  full_name?: string;
  category?: string;
  media_count?: number;
  follower_count?: number;
  following_count?: number;
  is_private?: boolean;
  is_business_account?: boolean;
  is_verified?: boolean;
  video_content_creator?: boolean;
  uses_link_in_bio?: boolean;
  links_in_bio?: string[];
  post_data?: CreatorProfilePost[];
};
