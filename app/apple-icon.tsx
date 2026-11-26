import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FBF6EE" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10, background: "#FFFCF7", border: "5px solid #3B2340", borderRadius: 14 }}>
          <div style={{ width: 70, height: 44, background: "#E8A0A8", borderRadius: 6 }} />
          <div style={{ width: 70, height: 44, background: "#C9A24B", borderRadius: 6 }} />
        </div>
      </div>
    ),
    size,
  );
}
