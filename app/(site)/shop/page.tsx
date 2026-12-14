import type { Metadata } from "next";

import { sanityFetch } from "@/sanity/lib/fetch";
import { projectMetaQuery } from "@/sanity/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const project = await sanityFetch({
    query: projectMetaQuery,
    params: { slug: "eko-digital" },
    // Metadata should never contain stega
    stega: false,
  });

  const title = "Eko Digital — Shop";
  const description =
    "Eko Digital, a stencil typeface built from three shapes. Pay what you want, from $10.";

  return {
    title,
    description,
    alternates: { canonical: "/shop" },
    openGraph: {
      title,
      description,
      url: "/shop",
      images: project?.image ? [project.image] : undefined,
    },
  };
}

// The shop itself is rendered by <Content> in the layout.
export default function ShopPage() {
  return <></>;
}
