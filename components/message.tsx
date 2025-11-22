"use client";
import type { UseChatHelpers } from "@ai-sdk/react";
import equal from "fast-deep-equal";
import { motion } from "framer-motion";
import Image from "next/image";
import { memo, useState } from "react";
import type { Vote } from "@/lib/db/schema";
import type { ChatMessage } from "@/lib/types";
import { cn, sanitizeText } from "@/lib/utils";
import { AnalyzeMedia } from "./analyze-media";
import { CreatorPostsList } from "./creator-posts-list";
import { CreatorProfileCard } from "./creator-profile-card";
// import { EnrichedProfileCard } from "./enriched-profile-card";
import { CreatorsTable } from "./creators-table";
import { useDataStream } from "./data-stream-provider";
import { DocumentToolResult } from "./document";
import { DocumentPreview } from "./document-preview";
import { MessageContent } from "./elements/message";
import { Response } from "./elements/response";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "./elements/tool";
import { GeneratedImage } from "./generated-image";
import { MessageActions } from "./message-actions";
import { MessageEditor } from "./message-editor";
import { MessageReasoning } from "./message-reasoning";
import { PreviewAttachment } from "./preview-attachment";
import { WebSearch } from "./web-search";

const PurePreviewMessage = ({
  chatId,
  message,
  vote,
  isLoading,
  setMessages,
  regenerate,
  isReadonly,
  requiresScrollPadding,
}: {
  chatId: string;
  message: ChatMessage;
  vote: Vote | undefined;
  isLoading: boolean;
  setMessages: UseChatHelpers<ChatMessage>["setMessages"];
  regenerate: UseChatHelpers<ChatMessage>["regenerate"];
  isReadonly: boolean;
  requiresScrollPadding: boolean;
}) => {
  const [mode, setMode] = useState<"view" | "edit">("view");

  const attachmentsFromMessage = message.parts.filter(
    (part) => part.type === "file"
  );

  useDataStream();

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="group/message w-full"
      data-role={message.role}
      data-testid={`message-${message.role}`}
      initial={{ opacity: 0 }}
    >
      <div
        className={cn("flex w-full items-start gap-2 md:gap-3", {
          "justify-end": message.role === "user" && mode !== "edit",
          "justify-start": message.role === "assistant",
        })}
      >
        {message.role === "assistant" && (
          <div className="-mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-background p-2 ring-1 ring-border">
            <Image
              alt="Echo Logo"
              height={32}
              src="/images/echo-logo.svg"
              width={32}
            />
          </div>
        )}

        <div
          className={cn("flex flex-col", {
            "gap-2 md:gap-4": message.parts?.some(
              (p) => p.type === "text" && p.text?.trim()
            ),
            "min-h-96": message.role === "assistant" && requiresScrollPadding,
            "w-full":
              (message.role === "assistant" &&
                message.parts?.some(
                  (p) => p.type === "text" && p.text?.trim()
                )) ||
              mode === "edit",
            "max-w-[calc(100%-2.5rem)] sm:max-w-[min(fit-content,80%)]":
              message.role === "user" && mode !== "edit",
          })}
        >
          {attachmentsFromMessage.length > 0 && (
            <div
              className="flex flex-row justify-end gap-2"
              data-testid={"message-attachments"}
            >
              {attachmentsFromMessage.map((attachment) => (
                <PreviewAttachment
                  attachment={{
                    name: attachment.filename ?? "file",
                    contentType: attachment.mediaType,
                    url: attachment.url,
                  }}
                  key={attachment.url}
                />
              ))}
            </div>
          )}

          {message.parts?.map((part, index) => {
            const { type } = part;
            const key = `message-${message.id}-part-${index}`;

            if (type === "reasoning" && part.text?.trim().length > 0) {
              return (
                <MessageReasoning
                  isLoading={isLoading}
                  key={key}
                  reasoning={part.text}
                />
              );
            }

            if (type === "text") {
              if (mode === "view") {
                return (
                  <div key={key}>
                    <MessageContent
                      className={cn([
                        "wrap-break-word w-fit rounded-2xl px-3 py-2",
                        message.role === "user" &&
                          "bg-primary text-right text-primary-foreground",
                        message.role === "assistant" &&
                          "bg-muted text-left text-foreground",
                      ])}
                      data-testid="message-content"
                    >
                      <Response>{sanitizeText(part.text)}</Response>
                    </MessageContent>
                  </div>
                );
              }

              if (mode === "edit") {
                return (
                  <div
                    className="flex w-full flex-row items-start gap-3"
                    key={key}
                  >
                    <div className="size-8" />
                    <div className="min-w-0 flex-1">
                      <MessageEditor
                        key={message.id}
                        message={message}
                        regenerate={regenerate}
                        setMessages={setMessages}
                        setMode={setMode}
                      />
                    </div>
                  </div>
                );
              }
            }

            if (type === "tool-createDocument") {
              const { toolCallId } = part;

              if (part.output && "error" in part.output) {
                return (
                  <div
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-500 dark:bg-red-950/50"
                    key={toolCallId}
                  >
                    Error creating document: {String(part.output.error)}
                  </div>
                );
              }

              return (
                <DocumentPreview
                  isReadonly={isReadonly}
                  key={toolCallId}
                  result={part.output}
                />
              );
            }

            if (type === "tool-updateDocument") {
              const { toolCallId } = part;

              if (part.output && "error" in part.output) {
                return (
                  <div
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-500 dark:bg-red-950/50"
                    key={toolCallId}
                  >
                    Error updating document: {String(part.output.error)}
                  </div>
                );
              }

              return (
                <div className="relative" key={toolCallId}>
                  <DocumentPreview
                    args={{ ...part.output, isUpdate: true }}
                    isReadonly={isReadonly}
                    result={part.output}
                  />
                </div>
              );
            }

            if (type === "tool-requestSuggestions") {
              const { toolCallId, state } = part;

              return (
                <Tool defaultOpen={true} key={toolCallId}>
                  <ToolHeader state={state} type="tool-requestSuggestions" />
                  <ToolContent>
                    {state === "input-available" && (
                      <ToolInput input={part.input} />
                    )}
                    {state === "output-available" && (
                      <ToolOutput
                        errorText={undefined}
                        output={
                          "error" in part.output ? (
                            <div className="rounded border p-2 text-red-500">
                              Error: {String(part.output.error)}
                            </div>
                          ) : (
                            <DocumentToolResult
                              isReadonly={isReadonly}
                              result={part.output}
                              type="request-suggestions"
                            />
                          )
                        }
                      />
                    )}
                  </ToolContent>
                </Tool>
              );
            }

            if (type === "tool-discoverCreators") {
              const { toolCallId, state } = part;

              if (state === "output-available") {
                return (
                  <div key={toolCallId}>
                    {"error" in part.output ? (
                      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-500 dark:bg-red-950/50">
                        Error: {String(part.output.error)}
                      </div>
                    ) : (
                      <CreatorsTable
                        creators={(part.output as any).creators || []}
                        total={(part.output as any).total}
                      />
                    )}
                  </div>
                );
              }

              return (
                <div className="space-y-4 p-4" key={toolCallId}>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Discovering creators...</span>
                  </div>
                </div>
              );
            }

            if (type === "tool-analyzeCreatorProfile") {
              const { toolCallId, state } = part;

              if (state === "output-available") {
                return (
                  <div key={toolCallId}>
                    {"error" in part.output ? (
                      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-500 dark:bg-red-950/50">
                        Error: {String(part.output.error)}
                      </div>
                    ) : (
                      <CreatorProfileCard profile={part.output as any} />
                    )}
                  </div>
                );
              }

              return (
                <div className="space-y-4 p-4" key={toolCallId}>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Analyzing profile...</span>
                  </div>
                </div>
              );
            }

            if (type === "tool-analyzeCreatorPosts") {
              const { toolCallId, state } = part;

              if (state === "output-available") {
                if (
                  part.output &&
                  typeof part.output === "object" &&
                  "posts" in part.output &&
                  Array.isArray((part.output as any).posts)
                ) {
                  return (
                    <CreatorPostsList
                      key={toolCallId}
                      posts={(part.output as any).posts}
                    />
                  );
                }

                if ((part.output as any)?.error) {
                  return (
                    <div
                      className="rounded-md bg-destructive/10 p-4 text-destructive text-sm"
                      key={toolCallId}
                    >
                      {(part.output as any).error}
                    </div>
                  );
                }
              }

              return null;
            }

            if (type === "tool-analyzeMedia") {
              const { toolCallId, state } = part;

              return (
                <AnalyzeMedia
                  input={part.input as any}
                  key={toolCallId}
                  output={part.output as any}
                  state={state}
                />
              );
            }

            if (type === "tool-web_search_preview") {
              const { toolCallId, state } = part;

              return (
                <WebSearch
                  input={part.input as any}
                  key={toolCallId}
                  output={part.output as any}
                  state={state}
                />
              );
            }

            if (type === "tool-generateImage") {
              const { toolCallId, state } = part;

              if (state === "output-available") {
                const output = part.output as any;
                if (output?.success) {
                  return (
                    <GeneratedImage
                      error={undefined}
                      generationTimeMs={output.generation_time_ms}
                      images={output.images}
                      key={toolCallId}
                      prompt={output.prompt}
                      startTime={undefined}
                      state="success"
                    />
                  );
                }
                return (
                  <GeneratedImage
                    error={output?.error}
                    key={toolCallId}
                    state="error"
                  />
                );
              }

              // Loading state
              const input = part.input as any;
              return (
                <GeneratedImage
                  key={toolCallId}
                  prompt={input?.generation_prompt}
                  startTime={Date.now()}
                  state="loading"
                />
              );
            }

            return null;
          })}

          {!isReadonly && (
            <MessageActions
              chatId={chatId}
              isLoading={isLoading}
              key={`action-${message.id}`}
              message={message}
              setMode={setMode}
              vote={vote}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export const PreviewMessage = memo(
  PurePreviewMessage,
  (prevProps, nextProps) => {
    if (prevProps.isLoading !== nextProps.isLoading) {
      return false;
    }
    if (prevProps.message.id !== nextProps.message.id) {
      return false;
    }
    if (prevProps.requiresScrollPadding !== nextProps.requiresScrollPadding) {
      return false;
    }
    if (!equal(prevProps.message.parts, nextProps.message.parts)) {
      return false;
    }
    if (!equal(prevProps.vote, nextProps.vote)) {
      return false;
    }

    return false;
  }
);

export const ThinkingMessage = () => {
  const role = "assistant";

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="group/message w-full"
      data-role={role}
      data-testid="message-assistant-loading"
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start justify-start gap-3">
        <div className="-mt-1 flex size-8 shrink-0 animate-spin items-center justify-center rounded-full bg-background p-2 ring-1 ring-border">
          <Image
            alt="Echo Logo"
            height={32}
            src="/images/echo-logo.svg"
            width={32}
          />
        </div>

        <div className="flex w-full flex-col gap-2 md:gap-4">
          <div className="p-0 text-muted-foreground text-sm">Thinking...</div>
        </div>
      </div>
    </motion.div>
  );
};
