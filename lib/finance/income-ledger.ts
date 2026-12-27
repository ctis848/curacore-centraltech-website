import { supabaseAdmin } from "@/lib/supabase/admin";

export type ProductLineFilter = "ALL" | "EMR" | "HOSPITALITY";

export interface IncomeStatementParams {
  productLine: ProductLineFilter;
  from?: string; // ISO date
  to?: string;   // ISO date
  currency?: string;
}

export async function getIncomeStatement(params: IncomeStatementParams) {
  let query = supabaseAdmin
    .from("financial_income_ledger")
    .select("*")
    .order("paid_at", { ascending: false });

  if (params.productLine !== "ALL") {
    query = query.eq("product_line", params.productLine);
  }
  if (params.currency) {
    query = query.eq("currency", params.currency.toUpperCase());
  }
  if (params.from) {
    query = query.gte("paid_at", params.from);
  }
  if (params.to) {
    query = query.lte("paid_at", params.to);
  }

  const { data: rows, error } = await query;
  if (error) throw new Error(error.message);

  const summaryByCurrency: Record<
    string,
    { grossMinor: number; refundMinor: number; netMinor: number; count: number }
  > = {};

  const byProductLine: Record<string, number> = { EMR: 0, HOSPITALITY: 0 };

  for (const row of rows ?? []) {
    const cur = row.currency || "NGN";
    if (!summaryByCurrency[cur]) {
      summaryByCurrency[cur] = { grossMinor: 0, refundMinor: 0, netMinor: 0, count: 0 };
    }
    const amt = Number(row.amount_minor || 0);
    if (row.status === "refunded" || row.revenue_type === "REFUND" || amt < 0) {
      summaryByCurrency[cur].refundMinor += Math.abs(amt);
      summaryByCurrency[cur].netMinor -= Math.abs(amt);
    } else {
      summaryByCurrency[cur].grossMinor += amt;
      summaryByCurrency[cur].netMinor += amt;
      summaryByCurrency[cur].count += 1;
      byProductLine[row.product_line] = (byProductLine[row.product_line] || 0) + amt;
    }
  }

  return {
    productLine: params.productLine,
    summaryByCurrency,
    byProductLine,
    transactions: rows ?? [],
  };
}