import "server-only";

export type VimeoThumbnail = { url: string; width: number; height: number };

/**
 * A Vimeo video's thumbnail via oEmbed (no API key needed). Cached for a day;
 * null if Vimeo doesn't answer, so a missing thumbnail never breaks a page.
 */
export async function vimeoThumbnail(
  id: number,
): Promise<VimeoThumbnail | null> {
  try {
    const res = await fetch(
      `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${id}`)}&width=1280`,
      { next: { revalidate: 60 * 60 * 24 } },
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data.thumbnail_url !== "string") return null;
    return {
      url: data.thumbnail_url,
      width: data.thumbnail_width ?? data.width,
      height: data.thumbnail_height ?? data.height,
    };
  } catch {
    return null;
  }
}

type CoverFields = {
  url: string | null;
  width: number | null;
  height: number | null;
  lqip: string | null;
  alt: string | null;
} | null;

/**
 * Video projects without a cover of their own show a frame from their Vimeo
 * video, which beats the old legacy thumbnails (often a flat color swatch)
 * and fills in projects that had no image at all. An explicit cover set in
 * the Studio still wins; projects without video keep their legacy image.
 */
export async function withVideoCovers<
  T extends {
    vimeo?: number | null;
    hasOwnCover?: boolean | null;
    cover: CoverFields;
  },
>(projects: T[]): Promise<T[]> {
  return Promise.all(
    projects.map(async (project) => {
      if (project.hasOwnCover || !project.vimeo) return project;
      const thumb = await vimeoThumbnail(project.vimeo);
      if (!thumb) return project;
      return {
        ...project,
        cover: { ...thumb, lqip: null, alt: project.cover?.alt ?? null },
      };
    }),
  );
}
