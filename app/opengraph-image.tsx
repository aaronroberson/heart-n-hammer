import { ImageResponse } from "next/og"
import { tripFeeWaived } from "@/config/pricing"

export const alt = "Heart & Hammer Handyman Services — Fixed right. Treated like family. Portland, Oregon."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const EMBER = "#E2672B"
const EMBER_BRIGHT = "#F2864B"
const MIST = "#F4F1EA"

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px 58px",
          background: "linear-gradient(135deg, #0B3D2E 0%, #0E5A63 40%, #0A1F3C 72%, #121614 100%)",
          color: MIST,
          position: "relative",
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        {/* Decorative shapes */}
        <div
          style={{
            position: "absolute",
            right: -170,
            top: -200,
            width: 640,
            height: 640,
            borderRadius: 9999,
            border: "2px solid rgba(226,103,43,0.34)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            bottom: -230,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(226,103,43,0.42) 0%, rgba(226,103,43,0) 68%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 1200,
            height: 8,
            background: "linear-gradient(90deg, #E2672B 0%, #F2864B 45%, rgba(226,103,43,0) 100%)",
            display: "flex",
          }}
        />

        {/* Brand row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 9999,
                border: "2px solid rgba(226,103,43,0.45)",
                background: "rgba(226,103,43,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path
                  d="M24 42.2S5.6 31.4 5.6 19.4C5.6 13.4 10.1 8.8 15.8 8.8c3.2 0 6.1 1.5 8.2 4 2.1-2.5 5-4 8.2-4 5.7 0 10.2 4.6 10.2 10.6C42.4 31.4 24 42.2 24 42.2Z"
                  fill={MIST}
                />
                <g transform="rotate(38 26 24)">
                  <rect x="24.2" y="15" width="3.4" height="24" rx="1.7" fill={EMBER} />
                  <path
                    d="M14.5 10.2h21.2c1 0 1.8.8 1.8 1.8v4.4c0 1-.8 1.8-1.8 1.8h-6.3l-2-2.1h-4.2l-2 2.1h-6.7c-1 0-1.8-.8-1.8-1.8V12c0-1 .8-1.8 1.8-1.8Z"
                    fill={EMBER}
                  />
                </g>
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>
                <span>Heart </span>
                <span style={{ color: EMBER_BRIGHT, marginLeft: 9, marginRight: 9 }}>&amp;</span>
                <span> Hammer</span>
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 6,
                  fontSize: 15,
                  letterSpacing: 4,
                  color: "rgba(244,241,234,0.58)",
                }}
              >
                HANDYMAN SERVICES · PORTLAND, OREGON
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 22px",
              borderRadius: 9999,
              border: "1px solid rgba(244,241,234,0.22)",
              background: "rgba(18,22,20,0.35)",
              fontSize: 19,
              color: "rgba(244,241,234,0.82)",
            }}
          >
            heartandhammerpdx.com
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              fontWeight: 800,
              letterSpacing: -4.5,
              lineHeight: 0.96,
            }}
          >
            Fixed right.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              fontWeight: 800,
              letterSpacing: -4.5,
              lineHeight: 1.02,
            }}
          >
            <span>Treated like </span>
            <span style={{ color: EMBER_BRIGHT, marginLeft: 22 }}>family.</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: 27,
              color: "rgba(244,241,234,0.74)",
            }}
          >
            Instant online estimates · 20–30% below typical Oregon pricing{tripFeeWaived ? " · trip fee waived" : ""}
          </div>
        </div>

        {/* Bottom pills */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: 9999,
              background: EMBER,
              color: "#121614",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Portland, OR
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: 9999,
              border: "1px solid rgba(244,241,234,0.22)",
              color: "rgba(244,241,234,0.82)",
              fontSize: 20,
            }}
          >
            Sun–Fri · 10 AM–6 PM Pacific
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: 9999,
              border: "1px solid rgba(244,241,234,0.22)",
              color: "rgba(244,241,234,0.82)",
              fontSize: 20,
            }}
          >
            17 handyman services
          </div>
        </div>
      </div>
    ),
    size,
  )
}
