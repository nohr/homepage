"use client";

import { AllPostQueryResult, TagQueryResult } from "@/sanity.types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ProjectEntry from "./project-entry";
import WorkStage from "./work-stage";
import { useLenis } from "lenis/react";
import useMediaQuery from "@/hooks/useMediaQuery";
import {
  matchesTag,
  openProjectKey,
  projectHref,
  projectKey,
  workHref,
} from "@/lib/projects";

type Project = AllPostQueryResult[number];

/** Filter chips: tags in use, falling back to the legacy `medium`. */
function filterOptions(projects: AllPostQueryResult, tags: TagQueryResult) {
  const options = new Map<string, string>();
  for (const project of projects) {
    if (project.tags?.length) {
      for (const tag of project.tags) {
        if (tag?.slug) options.set(tag.slug, tag.title || tag.slug);
      }
    } else if (project.medium && !options.has(project.medium)) {
      const named = tags.find((tag) => tag.slug?.current === project.medium);
      options.set(project.medium, named?.title || project.medium);
    }
  }
  return [...options].map(([value, label]) => ({ value, label }));
}

const chipClass =
  "px-2.5 py-0.5 rounded-full border text-[0.87em] lowercase outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current";

export default function ProjectList({
  projects,
  tags,
}: {
  projects: AllPostQueryResult;
  tags: TagQueryResult;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [hovered, setHovered] = useState<Project | undefined>();
  const tag = searchParams.get("t");
  const legacyId = searchParams.get("p");

  // The open project is addressed by the URL: /work/<slug> (or /work/<_id>).
  const key = openProjectKey(pathname);
  const open = key
    ? projects.find(
        (project) => projectKey(project) === key || project._id === key,
      )
    : undefined;

  const options = useMemo(
    () => filterOptions(projects, tags),
    [projects, tags],
  );

  // Redirect legacy ?p=<_id> links to the project's own URL.
  useEffect(() => {
    if (!legacyId) return;
    const project = projects.find((project) => project._id === legacyId);
    router.replace(project ? projectHref(project, tag) : workHref(tag), {
      scroll: false,
    });
  }, [legacyId, projects, router, tag]);

  const visible = projects.filter(
    (project) => matchesTag(project, tag) || project._id === open?._id,
  );

  return (
    <>
      <WorkStage open={open} hovered={hovered} />

      <div
        id="work-list"
        className="col-span-full md:col-span-2 md:col-start-5 pb-[240px] md:pb-[min(70vh,560px)] text-[15px] leading-[1.45]"
      >
        {/* Sticks under the fixed nav with a solid band behind it, so the
            list never scrolls beneath the nav's links. */}
        <div
          id="work-filters"
          className="sticky top-0 z-20 -mt-[90px] pt-[90px] pb-4 bg-white dark:bg-black"
        >
        {options.length > 1 && (
          <div
            role="group"
            aria-label="Filter projects"
            className="flex flex-wrap gap-1.5"
          >
            {[{ value: "", label: "All" }, ...options].map((option) => {
              const pressed = (tag ?? "") === option.value;
              return (
                <Link
                  key={option.value || "all"}
                  href={workHref(option.value || null)}
                  scroll={false}
                  aria-pressed={pressed}
                  className={
                    chipClass +
                    (pressed
                      ? " border-current"
                      : " border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-current")
                  }
                >
                  {option.label}
                </Link>
              );
            })}
          </div>
        )}
        </div>

        <ul className="list-none m-0 p-0 border-t border-zinc-200 dark:border-zinc-800">
          {visible.map((project) => {
            const isOpen = open?._id === project._id;
            return (
              <ProjectEntry
                key={project._id}
                project={project}
                href={isOpen ? workHref(tag) : projectHref(project, tag)}
                onClose={() => lenis?.scrollTo("#work-list", { offset: -90 })}
                onPreview={setHovered}
                isOpen={isOpen}
                dimmed={!!open && !isOpen}
                isDesktop={isDesktop}
              />
            );
          })}
        </ul>
      </div>
    </>
  );
}
