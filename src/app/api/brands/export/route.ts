import type { NextRequest } from "next/server";

import { getAllBrands } from "@/lib/brands/repository";

/**
 * GET /api/brands/export?format=json|csv
 * Downloads the whole directory as JSON or CSV (attachment).
 */
export async function GET(request: NextRequest) {
  const format = (
    request.nextUrl.searchParams.get("format") ?? "json"
  ).toLowerCase();
  const brands = getAllBrands();

  if (format === "csv") {
    const header = [
      "slug",
      "name",
      "domain",
      "website",
      "industry",
      "category",
      "founded",
      "headquarters",
      "country",
      "employees",
      "colors",
      "tags",
      "logo",
      "featured",
    ];
    const escape = (value: unknown): string => {
      const text = value === null || value === undefined ? "" : String(value);
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const rows = brands.map((brand) =>
      [
        brand.slug,
        brand.name,
        brand.domain,
        brand.website,
        brand.industry,
        brand.category,
        brand.founded ?? "",
        brand.headquarters ?? "",
        brand.country ?? "",
        brand.employees ?? "",
        brand.colors.map((color) => color.hex).join("|"),
        brand.tags.join("|"),
        brand.logo,
        brand.featured ? "true" : "false",
      ]
        .map(escape)
        .join(","),
    );

    return new Response([header.join(","), ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="brands.csv"',
      },
    });
  }

  return Response.json(
    {
      exportedAt: new Date().toISOString(),
      count: brands.length,
      brands,
    },
    {
      headers: {
        "Content-Disposition": 'attachment; filename="brands.json"',
      },
    },
  );
}
