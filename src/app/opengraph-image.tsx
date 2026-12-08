import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { restaurant } from "@/lib/data";

export const alt = `${restaurant.name} | Rooftop dining across ${restaurant.floors}, Bangkok`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));

export default async function OpenGraphImage() {
  const [background, bodoni, instrument] = await Promise.all([
    asset("og/river.jpg"),
    asset("fonts/BodoniModa-Medium.ttf"),
    asset("fonts/InstrumentSans-Medium.ttf"),
  ]);
  const backgroundSrc = `data:image/jpeg;base64,${background.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: "#0e1320" }}>
        <img src={backgroundSrc} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            background: "linear-gradient(90deg, rgba(14,19,32,0.96) 0%, rgba(14,19,32,0.82) 45%, rgba(14,19,32,0.15) 100%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", position: "relative", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width="56" height="56" viewBox="0 0 28 28" fill="none">
              <path d="M14 2.25 24 8.25v11.5L14 25.75 4 19.75V8.25L14 2.25Z" stroke="#cdb185" strokeWidth="1.35" />
              <path d="M14 6.5 20 10.2v7.6L14 21.5l-6-3.7v-7.6L14 6.5Z" stroke="#cdb185" strokeOpacity="0.55" strokeWidth="1" />
            </svg>
            <span style={{ fontFamily: "Bodoni Moda", fontSize: 52, color: "#ffffff" }}>{restaurant.name}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
            <span style={{ fontFamily: "Instrument Sans", fontSize: 22, letterSpacing: 4, color: "#cdb185" }}>
              {`${restaurant.floors.toUpperCase()} · BANGKOK`}
            </span>
            <span style={{ fontFamily: "Bodoni Moda", fontSize: 76, lineHeight: 1.05, color: "#ffffff", marginTop: 20 }}>
              {restaurant.tagline}
            </span>
            <span style={{ fontFamily: "Instrument Sans", fontSize: 28, color: "#a3abb9", marginTop: 28 }}>
              Sunset buffet · Tasting menu · Sky Bar
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bodoni Moda", data: bodoni, weight: 500, style: "normal" },
        { name: "Instrument Sans", data: instrument, weight: 500, style: "normal" },
      ],
    },
  );
}
