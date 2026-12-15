type LinkPreviewCardProps = {
  title: string;
  description?: string;
  image?: string | null;
  favicon?: string | null;
  top: number;
  left: number;
  /** Planet uses a tighter card. */
  compact?: boolean;
};

/** Shared dark OG hover card (writing links + planet). */
export default function LinkPreviewCard({
  title,
  description,
  image,
  favicon,
  top,
  left,
  compact = false,
}: LinkPreviewCardProps) {
  const width = compact ? 180 : 240;
  const imageHeight = compact ? 72 : 96;

  return (
    <div
      className="fixed z-[10000] pointer-events-none"
      style={{
        top,
        left,
        transform: "translate(-50%, calc(-100% - 10px))",
        width,
        maxWidth: `min(${width}px, calc(100vw - 24px))`,
        background: "#0d0d0d",
        border: "1px solid rgba(255,255,255,0.15)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
        fontFamily: "'EB Garamond', Georgia, serif",
        overflow: "hidden",
      }}
    >
      {image ? (
        <img
          src={image}
          alt=""
          style={{
            width: "100%",
            height: imageHeight,
            objectFit: "cover",
            display: "block",
            background: "rgba(255,255,255,0.04)",
          }}
        />
      ) : null}
      <div style={{ padding: compact ? "8px 12px" : "10px 12px", display: "flex", gap: 8 }}>
        {!compact && favicon ? (
          <img
            src={favicon}
            alt=""
            width={14}
            height={14}
            style={{ width: 14, height: 14, marginTop: 3, flexShrink: 0 }}
          />
        ) : null}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              color: "#fff",
              fontSize: 13,
              lineHeight: 1.35,
              fontWeight: 500,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            {title}
          </div>
          {description ? (
            <div
              style={{
                color: "rgba(255,255,255,0.55)",
                fontSize: 11,
                lineHeight: 1.4,
                marginTop: 4,
                overflow: "hidden",
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
              }}
            >
              {description}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
