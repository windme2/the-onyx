import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#0e1320" }}>
        <svg width="112" height="112" viewBox="0 0 28 28" fill="none">
          <path d="M14 2.25 24 8.25v11.5L14 25.75 4 19.75V8.25L14 2.25Z" stroke="#cdb185" strokeWidth="1.35" />
          <path d="M14 6.5 20 10.2v7.6L14 21.5l-6-3.7v-7.6L14 6.5Z" stroke="#cdb185" strokeOpacity="0.55" strokeWidth="1" />
        </svg>
      </div>
    ),
    size,
  );
}
