"use client";

import CustomPortableText from "@/app/_components/portable-text";
import Screen from "../_components/screen";
import {
  AllPostQueryResult,
  InfoQueryResult,
  TagQueryResult,
} from "@/sanity.types";
import ProjectList from "@/app/_components/project-list";
import Shop from "@/app/_components/shop";
import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { NAV_OFFSET, SECTION_TARGETS } from "@/lib/sections";

export default function Content({
  info,
  posts,
  tags,
}: {
  info: InfoQueryResult;
  posts: AllPostQueryResult;
  tags: TagQueryResult;
}) {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    const [, section, child] = pathname.split("/");
    // On /work/<slug> the open project scrolls itself into view.
    if (!section || child) return;
    // Land the section's first content just below the nav.
    lenis?.scrollTo(SECTION_TARGETS[section] ?? `#${section}`, {
      offset: NAV_OFFSET,
    });
  }, [pathname, lenis]);

  return (
    <>
      {/* homepage */}
      <Screen className="h-screen">
        <CustomPortableText
          className="w-full justify-self-center md:justify-self-auto  col-span-full row-start-3 row-span-1 md:col-start-5 md:row-start-4 md:col-span-3 md:row-span-2 indent-12 dark:!text-white"
          //@ts-expect-error stupid types
          value={info[0].bio}
        />
      </Screen>
      {/* Projects */}
      <Screen id="work" className="!pt-[16.67svh] min-h-svh">
        <Suspense fallback={null}>
          <ProjectList projects={posts} tags={tags} />
        </Suspense>
      </Screen>
      {/* Shop */}
      <Screen id="shop" className="!pt-[16.67svh] items-start">
        <h1 id="shop-title" className="col-span-full">Shop</h1>
        <Shop
          project={posts.find((project) => project.slug === "eko-digital")}
        />
      </Screen>
      {/* About */}
      <Screen id="about" className="!pt-[25svh] min-h-[calc(125svh-90px)]">
        <h1 id="about-title" className="row-start-1">About</h1>
        <p className="md:col-start-5 md:row-start-2 md:col-span-3 md:row-span-2 row-start-2 ">
          This page is currently under construction. <br /> Please reach me via
          email: hi[at]aitenoria.com
        </p>
      </Screen>
    </>
  );
}
