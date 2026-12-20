import { ImageResponse } from "next/og";
import { analyseWorkload } from "../../../lib/engine/engine";
import { validateLines } from "../../../lib/form-state";
import { getSupabase } from "../../../lib/supabase";

export const alt = "TokenTrim LLM savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let big = "Find your LLM savings";
  let small = "Free estimate in one minute";

  if (/^[A-Za-z0-9_-]{8,20}$/.test(id)) {
    const { data } = await getSupabase()
      .from("reports").select("lines").eq("id", id).maybeSingle();
    const lines = data ? validateLines(data.lines) : null;
    if (lines) {
      const r = analyseWorkload(lines);
      const money = new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD", maximumFractionDigits: 0,
      });
      big = r.monthlySaving < 50
        ? "Already efficient"
        : `${money.format(r.annualSaving)} / year`;
      small = r.monthlySaving < 50
        ? "This LLM setup has little left to save"
        : `could be saved on LLM API costs (${money.format(r.currentMonthly)}/mo today)`;
    }
  }

  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "center", padding: 80, background: "#0a0a0a", color: "white",
      }}>
        <div style={{ display: "flex", fontSize: 36, color: "#34d399" }}>TokenTrim</div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 700, marginTop: 24 }}>{big}</div>
        <div style={{ display: "flex", fontSize: 40, color: "#a3a3a3", marginTop: 16 }}>{small}</div>
      </div>
    ),
    size,
  );
}