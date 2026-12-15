"use client";

import Image from "next/image";
import { clsx } from "clsx";
import { AllPostQueryResult } from "@/sanity.types";
import { projectYear } from "@/lib/projects";
import PreviewContent from "./preview-content";

type Project = AllPostQueryResult[number];

/**
 * Desktop preview stage (left 4 columns). Follows the hovered or focused row
 * and locks to the open project. Empty and transparent otherwise, so the
 * point-cloud scan behind it stays visible.
 */
export default function WorkStage({
  open,
  hovered,
}: {
  open: Project | undefined;
  hovered: Project | undefined;
}) {
  const shown = hovered ?? open;
  const peek = hovered && hovered._id !== open?._id ? hovered : undefined;
  const caption = shown
    ? [shown.name, projectYear(shown)].filter(Boolean).join(", ")
    : "";

  return (
    <div className="hidden md:block md:col-span-4" aria-hidden="true">
      <figure
        className={clsx(
          "sticky z-10 top-[90px] m-0 h-[min(70vh,560px)] rounded-sm overflow-hidden motion-safe:transition-colors motion-safe:duration-300",
          shown ? "bg-zinc-100 dark:bg-zinc-950" : "bg-transparent",
        )}
      >
        {/* The open project's media stays mounted so its video keeps playing. */}
        {open && (
          <div className="absolute inset-4 bottom-9">
            <PreviewContent
              project={open}
              sizes="66vw"
              fill
              className="h-full w-full [&>div]:max-h-full"
            />
          </div>
        )}

        {/* Hovering another row lays its cover over the open media. */}
        {peek && (
          <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-950">
            {peek.cover?.url && (
              <div className="absolute inset-4 bottom-9">
                <Image
                  src={peek.cover.url}
                  alt=""
                  fill
                  placeholder={peek.cover.lqip ? "blur" : "empty"}
                  blurDataURL={peek.cover.lqip ?? undefined}
                  sizes="66vw"
                  className="object-contain select-none"
                />
              </div>
            )}
          </div>
        )}

        {caption && (
          <figcaption className="absolute left-3 bottom-2.5 text-xs text-zinc-600 dark:text-zinc-400">
            {caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
