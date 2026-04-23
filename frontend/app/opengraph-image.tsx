import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME } from "./metadata";

export const runtime = "edge";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  const bg = "#0B0F14";
  const card = "rgba(255,255,255,0.06)";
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
          background: bg,
          padding: 64,
          position: "relative",
          alignItems: "stretch",
          justifyContent: "stretch",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial',
        }}
      >
        {/* gradient orbs */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(900px 500px at 78% 8%, rgba(59,130,246,0.28) 0%, rgba(59,130,246,0) 55%), radial-gradient(700px 420px at 16% 92%, rgba(37,99,235,0.20) 0%, rgba(37,99,235,0) 60%)",
          }}
        />

        {/* subtle noise overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            opacity: 0.10,
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 24,
            flex: 1,
            borderRadius: 36,
            padding: 56,
            background: card,
            border: `1px solid ${border}`,
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: -0.5,
              }}
            >
              C
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: text,
                letterSpacing: -0.6,
              }}
            >
              {SITE_NAME}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                fontSize: 68,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -1.6,
                color: text,
              }}
            >
              Cover letters that get read.
            </div>
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.35,
                color: muted,
                maxWidth: 920,
              }}
            >
              {SITE_DESCRIPTION}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 14px",
                borderRadius: 999,
                background: "rgba(59,130,246,0.14)",
                border: "1px solid rgba(59,130,246,0.22)",
                color: text,
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              AI-powered writing
            </div>
            <div
              style={{
                color: "rgba(233,238,246,0.55)",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Free forever
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

