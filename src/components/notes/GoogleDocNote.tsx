"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import NoteArticle from "@/components/notes/NoteArticle";
import type {
  GoogleDocBlock,
  GoogleDocListItem,
  GoogleDocPayload,
} from "@/lib/googleDoc";

type GoogleDocContextValue = {
  data: GoogleDocPayload | null;
  loading: boolean;
};

const GoogleDocContext = createContext<GoogleDocContextValue>({
  data: null,
  loading: true,
});

const failedPayload = (): GoogleDocPayload => ({
  title: null,
  lastUpdated: null,
  lastUpdatedLabel: null,
  lastUpdatedShort: null,
  blocks: [],
  error: "Failed to load this note.",
});

const GOOGLE_DOC_CACHE_TTL_MS = 60_000;

type GoogleDocCacheEntry = {
  expiresAt: number;
  promise: Promise<GoogleDocPayload>;
};

const googleDocCache = new Map<string, GoogleDocCacheEntry>();

export function loadGoogleDoc(endpoint: string): Promise<GoogleDocPayload> {
  const cached = googleDocCache.get(endpoint);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const request = fetch(endpoint, { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) return failedPayload();
      return (await res.json()) as GoogleDocPayload;
    })
    .catch(() => failedPayload());

  googleDocCache.set(endpoint, {
    expiresAt: Date.now() + GOOGLE_DOC_CACHE_TTL_MS,
    promise: request,
  });
  return request;
}

export function GoogleDocProvider({
  endpoint,
  children,
}: {
  endpoint: string;
  children: ReactNode;
}) {
  const [data, setData] = useState<GoogleDocPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const json = await loadGoogleDoc(endpoint);
      if (!cancelled) {
        setData(json);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  return (
    <GoogleDocContext.Provider value={{ data, loading }}>
      {children}
    </GoogleDocContext.Provider>
  );
}

function useGoogleDoc() {
  return useContext(GoogleDocContext);
}

function ListItemsView({ items }: { items: GoogleDocListItem[] }) {
  return (
    <>
      {items.map((item, index) => (
        <li key={index}>
          <span dangerouslySetInnerHTML={{ __html: item.html }} />
          {item.childList ? (
            item.childList.type === "ol" ? (
              <ol>
                <ListItemsView items={item.childList.items} />
              </ol>
            ) : (
              <ul>
                <ListItemsView items={item.childList.items} />
              </ul>
            )
          ) : null}
        </li>
      ))}
    </>
  );
}

function BlocksView({ blocks }: { blocks: GoogleDocBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === "h3") {
          return (
            <h3
              key={`h3-${index}`}
              dangerouslySetInnerHTML={{ __html: block.html }}
            />
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={`ul-${index}`}>
              <ListItemsView items={block.items} />
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={`ol-${index}`}>
              <ListItemsView items={block.items} />
            </ol>
          );
        }
        return (
          <p
            key={`p-${index}`}
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
        );
      })}
    </>
  );
}

export function GoogleDocBody() {
  const { data, loading } = useGoogleDoc();

  if (loading && !data) {
    return <p>Loading…</p>;
  }

  if (!data) {
    return <p>Failed to load this note.</p>;
  }

  return (
    <>
      {data.error ? <p>{data.error}</p> : null}
      <BlocksView blocks={data.blocks} />
    </>
  );
}

export function GoogleDocArticle({
  title,
  endpoint,
  featuredImage,
  muted,
}: {
  title: string;
  endpoint: string;
  featuredImage?: {
    url: string;
    alt?: string;
    caption?: string;
  };
  muted?: boolean;
}) {
  return (
    <GoogleDocProvider endpoint={endpoint}>
      <GoogleDocArticleInner
        title={title}
        featuredImage={featuredImage}
        muted={muted}
      />
    </GoogleDocProvider>
  );
}

function GoogleDocArticleInner({
  title,
  featuredImage,
  muted,
}: {
  title: string;
  featuredImage?: {
    url: string;
    alt?: string;
    caption?: string;
  };
  muted?: boolean;
}) {
  const { data, loading } = useGoogleDoc();
  const eyebrow =
    loading || !data?.lastUpdatedLabel
      ? "Last updated at …"
      : `Last updated at ${data.lastUpdatedLabel}`;

  return (
    <NoteArticle
      title={title}
      subtitle=""
      eyebrow={eyebrow}
      featuredImage={featuredImage}
      muted={muted}
      linkPreviews={data?.previews}
    >
      <GoogleDocBody />
    </NoteArticle>
  );
}
