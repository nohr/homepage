"use client";

import Image from "next/image";
import VimeoVideo from "./vimeo-video";
import { AllPostQueryResult } from "@/sanity.types";
import { isPortrait } from "@/lib/projects";

/** A project's Vimeo video, or its cover image when it has none. */
export default function PreviewContent({
  project,
  className = "",
  sizes = "(min-width: 768px) 66vw, 100vw",
  fill = false,
}: {
  project: AllPostQueryResult[number];
  className?: string;
  sizes?: string;
  /** Scale the cover to fill the container (object-fit: contain). */
  fill?: boolean;
}) {
  const cover = project.cover;
  const preview_video = project.vimeo;

  return (
    <div
      className={`relative flex justify-center pointer-events-none flex-1 items-center ${className}`}
    >
      {preview_video ? (
        <VimeoVideo
          portrait={isPortrait(project)}
          key={preview_video}
          id={preview_video}
        />
      ) : null}
      {cover?.url && !preview_video && fill && (
        <Image
          src={cover.url}
          alt={cover.alt || project.name || ""}
          fill
          placeholder={cover.lqip ? "blur" : "empty"}
          blurDataURL={cover.lqip ?? undefined}
          sizes={sizes}
          priority
          className="pointer-events-none select-none object-contain"
        />
      )}
      {cover?.url && !preview_video && !fill && (
        <Image
          src={cover.url}
          alt={cover.alt || project.name || ""}
          width={cover.width ?? 1600}
          height={cover.height ?? 900}
          placeholder={cover.lqip ? "blur" : "empty"}
          blurDataURL={cover.lqip ?? undefined}
          sizes={sizes}
          priority
          className="pointer-events-none select-none object-contain max-h-full max-w-full w-auto h-auto"
        />
      )}
    </div>
  );
}
