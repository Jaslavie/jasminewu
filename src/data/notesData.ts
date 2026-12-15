export type NoteMeta = {
  id: string;
  title: string;
  subtitle: string;
  readingTime?: string;
  externalUrl?: string;
  isPinned?: boolean;
  /** When set, body is fetched live from this Google Doc id. */
  googleDocId?: string;
  featuredImage?: {
    url: string;
    alt?: string;
    caption?: string;
  };
};

export const notes: NoteMeta[] = [
  {
    id: "recently",
    title: "What I've been thinking about recently",
    subtitle: "",
    isPinned: true,
    googleDocId: "1A3W54OFgIw5H7xEw_GqKCj6pcMkmZlW5XcZ9fdU_pAw",
  },
  {
    id: "aesthetics",
    title: "Aesthetics",
    subtitle: "06-02-26",
    readingTime: "2",
  },
  {
    id: "living-ecosystems",
    title: "Living Ecosystems",
    subtitle: "10-18-25",
    readingTime: "5",
    featuredImage: {
      url: "/writing/ecosystemThumbnail.png",
      caption: "",
    },
  },
  {
    id: "principles",
    title: "Principles",
    subtitle: "02-18-25",
    readingTime: "4",
  },
  {
    id: "outsized-bets",
    title: "How to make outsized bets",
    subtitle: "02-09-25",
    externalUrl: "https://substack.com/home/post/p-156802970",
  },
];
