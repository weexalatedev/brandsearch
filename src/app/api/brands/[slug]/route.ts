import { getBrandBySlug } from "@/lib/brands/repository";

/** GET /api/brands/:slug */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) {
    return Response.json({ error: "Brand not found" }, { status: 404 });
  }
  return Response.json(brand);
}

