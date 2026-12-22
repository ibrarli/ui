import { ImageResponse } from "next/og"

import { getComponents } from "@/lib/registry"

export const alt = "Apen UI: rounded, dashboard-ready React components by Apen Apps"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  const count = getComponents().length

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f4f5f7",
          color: "#111827",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 700 }}>
          <span>Apen</span>
          <span
            style={{
              backgroundImage: "linear-gradient(135deg, #f15a29, #00aeef)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            UI
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
            Rounded components for beautiful dashboards
          </div>
          <div style={{ fontSize: 30, color: "#5f6368" }}>
            {`${count} React components · Tailwind CSS v4 · Copy them, own them`}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              height: 14,
              width: 420,
              borderRadius: 999,
              backgroundImage: "linear-gradient(90deg, #f15a29, #00aeef)",
            }}
          />
          <div style={{ fontSize: 28, color: "#5f6368" }}>ui.apenapps.com</div>
        </div>
      </div>
    ),
    size
  )
}
