import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FLAGS = ["#C8553D", "#E8A0A8", "#9DB59A", "#C9A24B", "#9CC3D5", "#B9A3D0"];
const SLOTS = ["#F6D6D9", "#D8E6D4", "#D9E7EF", "#EFE1C2"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FBF6EE", position: "relative", fontFamily: "serif" }}>
        {/* bunting */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
          {Array.from({ length: 14 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 0,
                height: 0,
                borderLeft: "30px solid transparent",
                borderRight: "30px solid transparent",
                borderTop: `64px solid ${FLAGS[i % FLAGS.length]}`,
                opacity: 0.85,
                marginTop: Math.round(Math.sin((i / 13) * Math.PI) * 26),
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", width: 760 }}>
          <div style={{ fontSize: 40, color: "#A8432E", fontStyle: "italic" }}>Tara, picture tayo!</div>
          <div style={{ fontSize: 72, color: "#3B2340", lineHeight: 1.02, marginTop: 10, fontWeight: 700 }}>Barrio Fiesta Booth</div>
          <div style={{ fontSize: 36, color: "#6B5070", marginTop: 18, lineHeight: 1.3 }}>
            Your fiesta photobooth, right in your browser. Free, no sign-up, photos stay on your device.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#FFFCF7",
              padding: 14,
              gap: 12,
              borderRadius: 10,
              transform: "rotate(-5deg)",
              boxShadow: "0 30px 60px -20px rgba(59,35,64,0.45)",
            }}
          >
            {SLOTS.map((c) => (
              <div key={c} style={{ width: 170, height: 108, background: c, borderRadius: 10, display: "flex" }} />
            ))}
            <div style={{ fontSize: 26, color: "#3B2340", textAlign: "center", display: "flex", justifyContent: "center", fontStyle: "italic" }}>Mabuhay!</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
