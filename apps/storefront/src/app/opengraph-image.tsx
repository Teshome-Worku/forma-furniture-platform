import { ImageResponse } from "next/og";

export const alt = "ZED Furniture — Contemporary Furniture & 3D Showroom";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#F5F2EC",
          color: "#292723",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "14px",
              background: "#2B4233",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#F5F2EC",
              fontSize: "30px",
              fontWeight: 700,
            }}
          >
            Z
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "30px",
                letterSpacing: "0.14em",
                fontWeight: 600,
                lineHeight: 1,
              }}
            >
              ZED
            </span>
            <span
              style={{
                fontSize: "13px",
                letterSpacing: "0.34em",
                textTransform: "uppercase",
                color: "#5b5750",
                marginTop: "6px",
                fontFamily: "sans-serif",
              }}
            >
              Furniture
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: "82px",
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#292723",
              display: "flex",
              gap: "20px",
            }}
          >
            <span style={{ color: "#2B4233" }}>Meet ZED</span>
            <span>Furniture.</span>
          </div>
          <p
            style={{
              fontSize: "26px",
              lineHeight: 1.45,
              color: "#5b5750",
              marginTop: "24px",
              fontFamily: "sans-serif",
            }}
          >
            Contemporary furniture crafted in solid walnut, natural oak, and
            woven bouclé — built for modern living and previewed in 3D.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #DCD3C5",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#765B46",
            fontFamily: "sans-serif",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          <span>Addis Ababa · Commerce · Interactive 3D Showroom</span>
          <span style={{ color: "#2B4233", fontWeight: 600 }}>
            Full-Stack Platform
          </span>
        </div>
      </div>
    ),
    size,
  );
}
