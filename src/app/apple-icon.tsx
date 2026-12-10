import { ImageResponse } from "next/og";
import { markPaths } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#0e1320" }}>
        <svg width="112" height="112" viewBox="0 0 28 28" fill="none">
          <path d={markPaths.outer} strokeLinejoin="round" stroke="#cdb185" strokeWidth="1.35" />
          <path d={markPaths.inner} strokeLinejoin="round" stroke="#cdb185" strokeOpacity="0.55" strokeWidth="1" />
        </svg>
      </div>
    ),
    size,
  );
}
