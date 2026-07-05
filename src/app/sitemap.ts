import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600; // revalidate at most hourly

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://leaguecircuit.com";

  // Static marketing pages
  const routes = ["", "/contact", "/privacy", "/terms", "/login", "/register"].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.5,
  }));

  try {
    // Fetch all public tournaments (excluding DRAFT status) and their matches
    const tournaments = await prisma.tournament.findMany({
      where: {
        status: { not: "DRAFT" },
      },
      select: {
        slug: true,
        updatedAt: true,
        stages: {
          select: {
            matches: {
              select: {
                id: true,
                scheduledAt: true,
                startedAt: true,
                completedAt: true,
              },
            },
          },
        },
      },
    });

    const dynamicRoutes: MetadataRoute.Sitemap = [];

    for (const t of tournaments) {
      // Main tournament page
      dynamicRoutes.push({
        url: `${siteUrl}/t/${t.slug}`,
        lastModified: t.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.8,
      });

      // Individual match detail pages
      const matches = t.stages.flatMap((s) => s.matches);
      for (const m of matches) {
        // Last modified date of the match page is when it completed, started, was scheduled, or tournament update
        const lastMod = m.completedAt || m.startedAt || m.scheduledAt || t.updatedAt;
        dynamicRoutes.push({
          url: `${siteUrl}/t/${t.slug}/matches/${m.id}`,
          lastModified: lastMod,
          changeFrequency: "daily" as const,
          priority: 0.6,
        });
      }
    }

    return [...routes, ...dynamicRoutes];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return routes;
  }
}
