import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/printify";

// Always run on the server at request time (the Printify fetch itself is cached for 60s).
export const dynamic = "force-dynamic";

/**
 * GET /api/products
 *
 * 1. Fetches https://api.printify.com/v1/shops.json and takes the first shop.
 * 2. Fetches https://api.printify.com/v1/shops/{shop.id}/products.json (all pages).
 * 3. Returns visible, enabled products in a clean shape.
 *
 * Only PRINTIFY_API_TOKEN (from .env.local) is required. The token is read on the
 * server and is never included in the response.
 */
export async function GET() {
  const catalog = await getCatalog();

  if (catalog.source === "error") {
    return NextResponse.json(
      { source: catalog.source, count: 0, products: [], error: catalog.error },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      source: catalog.source, // "printify" (live) or "mock" (sample products)
      shop: catalog.shopTitle ?? null,
      count: catalog.products.length,
      products: catalog.products,
      ...(catalog.error ? { warning: catalog.error } : {}),
      ...(catalog.missingToken
        ? { warning: "PRINTIFY_API_TOKEN is not set, so sample products are being shown." }
        : {}),
    },
    {
      headers: {
        "Cache-Control":
          catalog.source === "printify"
            ? "public, s-maxage=60, stale-while-revalidate=300"
            : "no-store",
      },
    },
  );
}
