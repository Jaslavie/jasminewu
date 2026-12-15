import Image from "next/image";
import { noteCaptionClass, pageContentStyle } from "@/components/home/pageStyles";

interface ArticleHeaderProps {
  title: string;
  date: string;
  readingTime?: string;
  isDraft?: boolean;
  /** Optional line above the title, e.g. last updated. */
  eyebrow?: string;
  featuredImage?: {
    url: string;
    alt?: string;
    caption?: string;
  };
  muted?: boolean;
  titleLowercase?: boolean;
}

export default function ArticleHeader({
  title,
  date,
  readingTime,
  isDraft = false,
  eyebrow,
  featuredImage,
  muted = false,
  titleLowercase = true,
}: ArticleHeaderProps) {
  const titleClass = muted
    ? `mb-1 font-serif text-[32px] italic leading-none text-white/[0.15] md:text-[36px]${titleLowercase ? " lowercase" : ""}`
    : `mb-1 font-serif text-[32px] italic leading-none text-white md:text-[36px]${titleLowercase ? " lowercase" : ""}`;

  const metaClass = muted
    ? "flex items-center gap-2 text-md text-white/[0.15]"
    : "flex items-center gap-2 text-md text-[var(--color-text-muted)]";

  const eyebrowClass = muted
    ? "mb-3 text-sm text-white/[0.15]"
    : "mb-3 text-sm text-[var(--color-text-muted)]";

  return (
    <>
      <div className="mb-[52px]">
        {eyebrow ? (
          <p
            className={eyebrowClass}
            style={{ fontFamily: pageContentStyle.fontFamily }}
          >
            {eyebrow}
          </p>
        ) : null}
        <h1 className={titleClass} style={{ fontFamily: pageContentStyle.fontFamily }}>
          {title}
        </h1>
        {date || readingTime ? (
          <div className={metaClass} style={{ fontFamily: pageContentStyle.fontFamily }}>
            {date ? <p className="text-inherit">{date}</p> : null}
            {date && readingTime ? <span className="text-inherit">•</span> : null}
            {readingTime ? (
              <p className="text-inherit">{readingTime} min read</p>
            ) : null}
            {isDraft ? <span className="text-inherit">•</span> : null}
            {isDraft ? (
              <span
                className={`inline-flex items-center border px-1.5 py-[1px] text-[11px] leading-none tracking-[0.08em] ${
                  muted
                    ? "border-white/[0.12] text-white/[0.15]"
                    : "border-white/25 text-[var(--color-text-subheading)]"
                }`}
              >
                DRAFT
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {featuredImage ? (
        <div className={`mb-8 ${muted ? "opacity-[0.15]" : ""}`}>
          <Image
            src={featuredImage.url}
            alt={featuredImage.alt || title}
            width={1000}
            height={1000}
            className="h-auto w-full"
          />
          {featuredImage.caption ? (
            <p className={noteCaptionClass}>{featuredImage.caption}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
