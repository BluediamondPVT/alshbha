import React from "react";

interface ProductZoomPaneProps {
  zoomActive: boolean;
  zoomImage: string | null;
  zoomPos: { x: number; y: number };
}

export default function ProductZoomPane({
  zoomActive,
  zoomImage,
  zoomPos,
}: ProductZoomPaneProps) {
  return (
    <div className="tf-zoom-main">
      {zoomActive && zoomImage && (
        <div
          className="drift-zoom-pane drift-open drift-opening"
          style={{
            display: "block",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "520px",
            backgroundColor: "#fff",
            backgroundImage: zoomImage
              ? `url("${encodeURI(zoomImage).replace(/\(/g, "%28").replace(/\)/g, "%29")}")`
              : "none",
            backgroundRepeat: "no-repeat",
            backgroundSize: "260%",
            backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
            boxShadow: "0 1px 5px rgba(127,127,127,0.02), 0 5px 18px rgba(127,127,127,0.2)",
            zIndex: 100,
            borderRadius: "10px",
            overflow: "hidden",
            transition: "background-position 0.03s ease-out",
          }}
        />
      )}
    </div>
  );
}
