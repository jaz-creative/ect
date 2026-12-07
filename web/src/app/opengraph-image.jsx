import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The default share card (Facebook, LinkedIn, Slack, iMessage) for every page
// that doesn't set its own image under SEO → Open graph in the Studio.
export const alt = "Environmental Clean Technologies";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/brand/ect-logo.svg"));
  const src = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "#ffffff",
          borderBottom: "24px solid #295569",
        }}
      >
        <img src={src} width={460} height={196} alt="" />
        <div style={{ display: "flex", flexDirection: "column", color: "#10283a" }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.1 }}>
            Environmental Clean Technologies
          </div>
          <div style={{ fontSize: 34, color: "#556a78", marginTop: 16 }}>
            US-made MXenes and PFAS destruction · ASX: ECT
          </div>
        </div>
      </div>
    ),
    size,
  );
}
