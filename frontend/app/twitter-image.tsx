import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME } from "./metadata";

export const runtime = "edge";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function TwitterImage() {
  const bg = "#0B0F14";
  const border = "rgba(255,255,255,0.10)";
  const text = "#E9EEF6";
  const muted = "rgba(233,238,246,0.72)";
  const accent = "#3B82F6";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: bg,
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial',
        }}
      >
        <div
          style={{
            width: 1080,
            height: 510,
            borderRadius: 34,
            border: `1px solid ${border}`,
            background:
              "radial-gradient(750px 420px at 75% 10%, rgba(59,130,246,0.30) 0%, rgba(59,130,246,0) 55%), rgba(255,255,255,0.05)",
            padding: 52,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                background: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 800,
                fontSize: 20,
              }}
            >
              C
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: text }}>{SITE_NAME}</div>
          </div>

          <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.05, color: text }}>
            Tailored cover letters.
            <br />
            In seconds.
          </div>

          <div style={{ fontSize: 28, lineHeight: 1.35, color: muted, maxWidth: 900 }}>
            {SITE_DESCRIPTION}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

