import { NextRequest, NextResponse } from "next/server";
import { getIncomeStatement, type ProductLineFilter } from "@/lib/finance/income-ledger";

const ALLOWED_FILTERS = new Set<ProductLineFilter>(["ALL", "EMR", "HOSPITALITY"]);

export async function GET(req: NextRequest) {
  // TODO: Replace with your CentralCore admin session check
  // const session = await requireCentralCoreAdmin(req);
  // if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const rawProduct = (searchParams.get("productLine") || "ALL").toUpperCase() as ProductLineFilter;
  const productLine: ProductLineFilter = ALLOWED_FILTERS.has(rawProduct) ? rawProduct : "ALL";
  const currency = searchParams.get("currency") || undefined;
  const from = searchParams.get("from") || undefined;
  const to = searchParams.get("to") || undefined;

  try {
    const report = await getIncomeStatement({ productLine, currency, from, to });
    return NextResponse.json({ ok: true, ...report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load income statement." },
      { status: 500 }
    );
  }
}