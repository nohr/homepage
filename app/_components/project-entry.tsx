"use client";

import { AllPostQueryResult } from "@/sanity.types";
import { clsx } from "clsx";
import { PortableText } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import PreviewContent from "./preview-content";
import { projectKey, projectMedium, projectYear } from "@/lib/projects";

type Project = AllPostQueryResult[number];

export default function ProjectEntry({
  project,
  href,
  onClose,
  onPreview,
  isOpen,
  dimmed,
  isDesktop,
}: {
  project: Project;
  /** The project URL when closed, the list URL when open. */
  href: string;
  onClose: () => void;
  /** Called with the project on hover/focus, `undefined` on leave/blur. */
  onPreview: (project: Project | undefined) => void;
  isOpen: boolean;
  /** Another project is open. */
  dimmed: boolean;
  /** On desktop the media lives in the stage, not in the row. */
  isDesktop: boolean;
}) {
  const lenis = useLenis();
  const rowRef = useRef<HTMLLIElement>(null);
  const year = projectYear(project);
  const medium = projectMedium(project);
  const cover = project.cover;
  const detailId = `detail-${project._id}`;

  // Bring the row into view when it opens.
  useEffect(() => {
    if (isOpen && rowRef.current) {
      // Land just below the sticky filter band (which includes the nav's 90px).
      const band = document.getElementById("work-filters")?.offsetHeight ?? 90;
      lenis?.scrollTo(rowRef.current, { offset: -band });
    }
  }, [isOpen, lenis]);

  const facts: Array<[string, string]> = [];
  if (year) facts.push(["Year", String(year)]);
  if (medium) facts.push(["Medium", medium]);
  if (project.role) facts.push(["Role", project.role]);

  return (
    <li
      ref={rowRef}
      id={project._id}
      className="border-b border-zinc-200 dark:border-zinc-800"
    >
      <Link
        href={href}
        scroll={false}
        aria-expanded={isOpen}
        aria-controls={detailId}
        onClick={isOpen ? onClose : undefined}
        onMouseEnter={() => onPreview(project)}
        onMouseLeave={() => onPreview(undefined)}
        onFocus={() => onPreview(project)}
        onBlur={() => onPreview(undefined)}
        className={clsx(
          "group grid grid-cols-[56px_1fr_auto] md:grid-cols-[1fr_auto] items-center gap-3 w-full py-2.5 rounded-sm",
          "outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-current",
          "motion-safe:transition-opacity motion-safe:duration-[250ms]",
          dimmed && "opacity-45",
        )}
      >
        {/* Mobile thumbnail */}
        <span className="md:hidden relative size-14 rounded-sm overflow-hidden bg-zinc-100 dark:bg-zinc-900">
          {cover?.url && (
            <Image
              src={cover.url}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-medium group-hover:underline underline-offset-[3px]">
            {isOpen && (
              <span aria-hidden="true">× </span>
            )}
            {isOpen && <span className="sr-only">Close </span>}
            {project.name}
          </span>
          {medium && (
            <span className="block text-[0.87em] text-zinc-600 dark:text-zinc-400">
              {medium}
            </span>
          )}
        </span>
        <span className="text-zinc-600 dark:text-zinc-400 tabular-nums">
          {year}
        </span>
      </Link>

      {isOpen && (
        <div id={detailId} className="grid gap-3.5 pb-5">
          {!isDesktop && (
            <PreviewContent
              project={project}
              sizes="100vw"
              className="rounded-sm overflow-hidden"
            />
          )}
          {project.content ? (
            <div className="max-w-[60ch] text-zinc-600 dark:text-zinc-400 [&_p]:mb-2 [&_a]:underline">
              <PortableText value={project.content} />
            </div>
          ) : null}
          {facts.length > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 m-0 text-[0.87em]">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
                  <dd className="m-0">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="text-[0.8em] text-zinc-600 dark:text-zinc-400 tabular-nums break-all">
            aitenoria.com/work/
            <b className="font-medium text-black dark:text-white">
              {projectKey(project)}
            </b>
          </div>
        </div>
      )}
    </li>
  );
}
