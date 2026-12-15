"use client";

import localFont from "next/font/local";
import Script from "next/script";
import { PortableText } from "next-sanity";
import { useEffect, useRef, useState } from "react";
import { AllPostQueryResult } from "@/sanity.types";

// Web subset of Eko Digital (Latin + Latin-1), only for the specimen.
const eko = localFont({
  src: "../_fonts/eko-digital-web.woff2",
  display: "swap",
  preload: false,
});

export const PRODUCT_URL = "https://aitenoria.gumroad.com/l/eko";

const GLYPHS = [
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
];

const muted = "text-zinc-600 dark:text-zinc-400";

export default function Shop({
  project,
}: {
  /** The Eko Digital project, for its description. */
  project: AllPostQueryResult[number] | undefined;
}) {
  const [size, setSize] = useState(120);
  const [text, setText] = useState("Èkó");
  const sectionRef = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);

  // Load Gumroad's overlay script only once the shop is close to view.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || nearby) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNearby(true),
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [nearby]);

  return (
    <>
      {nearby && (
        <Script src="https://gumroad.com/js/gumroad.js" strategy="lazyOnload" />
      )}

      {/* Specimen */}
      <div
        ref={sectionRef}
        className="col-span-full md:col-span-4 relative z-10 flex flex-col gap-4 text-[15px] leading-[1.45]"
      >
        <div className="rounded-sm bg-zinc-100 dark:bg-zinc-950 p-4 flex flex-col gap-3">
          <label htmlFor="eko-specimen" className="sr-only">
            Type to try Eko Digital
          </label>
          <textarea
            id="eko-specimen"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            rows={1}
            className={`${eko.className} w-full resize-none bg-transparent outline-hidden leading-[1.05] min-h-[1.2em] [field-sizing:content] break-words`}
            style={{ fontSize: size }}
          />
          <div className={`flex items-center gap-3 text-xs ${muted}`}>
            <label htmlFor="eko-size">Size</label>
            <input
              id="eko-size"
              type="range"
              min={24}
              max={280}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="flex-1 max-w-64 accent-current"
            />
            <span className="tabular-nums w-12">{size}px</span>
            <span className="ml-auto hidden sm:inline">Type to try it</span>
          </div>
        </div>

        <div
          className={`${eko.className} rounded-sm bg-zinc-100 dark:bg-zinc-950 p-4 grid gap-y-2 text-[clamp(28px,4.2vw,52px)] leading-none`}
          aria-label="Eko Digital glyphs"
        >
          {GLYPHS.map((row) => (
            <p key={row} className="m-0 break-all tracking-wide">
              {row}
            </p>
          ))}
        </div>
      </div>

      {/* Product */}
      <div className="col-span-full md:col-span-2 md:col-start-5 relative z-10 flex flex-col gap-4 text-[15px] leading-[1.45]">
        <div>
          <h2 className="font-medium">Eko Digital</h2>
          <p className={muted}>Typeface · $10+, pay what you want</p>
        </div>
        {project?.content ? (
          <div className={`max-w-[60ch] ${muted} [&_p]:mb-2`}>
            <PortableText value={project.content} />
          </div>
        ) : null}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 m-0 text-[0.87em]">
          <dt className={muted}>Includes</dt>
          <dd className="m-0">OTF font file</dd>
          <dt className={muted}>Glyphs</dt>
          <dd className="m-0">A–Z, a–z, 0–9, punctuation</dd>
        </dl>
        <div className="flex flex-col gap-2 items-start">
          <a
            href={PRODUCT_URL}
            className="px-4 py-1.5 rounded-full border border-current hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current motion-safe:transition-colors"
          >
            Buy Eko Digital
          </a>
          <span className={`text-xs ${muted}`}>
            Checkout by Gumroad. You can name your price.
          </span>
        </div>
      </div>
    </>
  );
}
