import React from "react";
import Image from "next/image";

interface ProductGalleryProps {
  title: string;
  images: string[];
  zoomActive: boolean;
  hoveredIdx: number | null;
  lensPos: { x: number; y: number };
  onMouseEnterImage: (img: string, idx: number, e: React.MouseEvent<HTMLAnchorElement>) => void;
  onMouseMoveImage: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onMouseLeaveImage: () => void;
}

export default function ProductGallery({
  title,
  images,
  zoomActive,
  hoveredIdx,
  lensPos,
  onMouseEnterImage,
  onMouseMoveImage,
  onMouseLeaveImage,
}: ProductGalleryProps) {
  if (!images || images.length === 0) return null;

  return (
    <div className="tf-product-media-wrap wrapper-gallery-scroll">
      {/* Big Hero First Image */}
      <div className="mb_10 position-relative">
        <a
          href={images[0]}
          target="_blank"
          rel="noopener noreferrer"
          className="item item-img-color d-block position-relative"
          onMouseEnter={(e) => onMouseEnterImage(images[0], 0, e)}
          onMouseMove={onMouseMoveImage}
          onMouseLeave={onMouseLeaveImage}
          style={{ cursor: "crosshair", overflow: "hidden" }}
        >
          <Image
            className="tf-image-zoom w-100"
            data-zoom={images[0]}
            src={images[0]}
            alt={`${title} Main View`}
            width={900}
            height={1200}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
          />
          {/* Hover Bounding Box lens */}
          {zoomActive && hoveredIdx === 0 && (
            <div
              className="drift-bounding-box drift-open"
              style={{
                position: "absolute",
                width: "160px",
                height: "160px",
                top: `${lensPos.y - 80}px`,
                left: `${lensPos.x - 80}px`,
                pointerEvents: "none",
                boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.4) inset",
                backgroundColor: "rgba(255, 255, 255, 0.25)",
                zIndex: 10,
              }}
            />
          )}
        </a>
      </div>

      {/* 2-Column Grid for All Remaining Images */}
      {images.length > 1 && (
        <div className="d-grid grid-template-columns-2 gap-10" id="gallery-started">
          {images.slice(1).map((imgUrl, idx) => {
            const actualIdx = idx + 1;
            return (
              <div
                key={actualIdx}
                className="position-relative overflow-hidden"
                style={{ borderRadius: "10px" }}
              >
                <a
                  href={imgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="item item-img-color d-block position-relative"
                  onMouseEnter={(e) => onMouseEnterImage(imgUrl, actualIdx, e)}
                  onMouseMove={onMouseMoveImage}
                  onMouseLeave={onMouseLeaveImage}
                  style={{ cursor: "crosshair", overflow: "hidden" }}
                >
                  <Image
                    className="radius-10 tf-image-zoom w-100"
                    data-zoom={imgUrl}
                    src={imgUrl}
                    alt={`${title} Detail View ${actualIdx}`}
                    width={600}
                    height={800}
                    sizes="(max-width: 768px) 50vw, 25vw"
                    style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
                  />
                  {/* Hover Bounding Box lens */}
                  {zoomActive && hoveredIdx === actualIdx && (
                    <div
                      className="drift-bounding-box drift-open"
                      style={{
                        position: "absolute",
                        width: "140px",
                        height: "140px",
                        top: `${lensPos.y - 70}px`,
                        left: `${lensPos.x - 70}px`,
                        pointerEvents: "none",
                        boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.4) inset",
                        backgroundColor: "rgba(255, 255, 255, 0.25)",
                        zIndex: 10,
                      }}
                    />
                  )}
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
