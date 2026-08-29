import { ImageResponse } from "next/og";

export const alt = "howmuchismydomain — free domain value checker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5f2eb",
          color: "#191914",
          padding: "68px 76px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 27, fontWeight: 600 }}>
          <div
            style={{
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #a97835",
              borderRadius: 9,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: 3, background: "#a97835" }} />
          </div>
          howmuchismydomain
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ maxWidth: 980, fontSize: 78, lineHeight: 1.02, letterSpacing: "-4px", fontWeight: 600 }}>
            how much is your domain really worth?
          </div>
          <div style={{ fontSize: 27, color: "#59574f" }}>
            free domain value checker · transparent appraisal range · live registration data
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#76501f", fontSize: 22 }}>
          enter any domain. see the estimate and every factor behind it.
        </div>
      </div>
    ),
    size,
  );
}
