import type { ReactNode } from "react";
import ChaosLink from "@/components/ui/Link";

export interface CurationItem {
  title: string;
  link: string;
  citation?: {
    number: number;
    content: ReactNode;
  };
}

export interface CurationData {
  // history: CurationItem[];
  writing: CurationItem[];
  films: CurationItem[];
  places: CurationItem[];
  // blogs: CurationItem[];
}

export const curationsData: CurationData = {
  //* ========== History ==========
  // history: [
  //   {
  //     title: "D-Day FDR Prayer",
  //     link: "https://www.youtube.com/watch?v=IMy1ZLyaSqk&list=PLrvljGPnb6yWcRrURLXtfkWlN3J5MswoP&index=3",
  //   },
  //   {
  //     title: "Downfall (film)",
  //     link: "https://en.wikipedia.org/wiki/Downfall_(2004_film)",
  //   },
  //   {
  //     title: "Hacksaw Ridge (film)",
  //     link: "https://www.imdb.com/title/tt2119532/?ref_=nv_sr_srsg_1_tt_5_nm_2_in_0_q_hacksa",
  //   },
  //   {
  //     title: "The Diary of Anne Frank",
  //     link: "https://www.amazon.com/Anne-Frank-Diary-Young-Girl/dp/B007Z332A0/",
  //   },
  //   {
  //     title: "Flight 93 Revolt",
  //     link: "https://www.youtube.com/watch?v=x5i-tvvHX68",
  //   },
  // ],

  //* ========== Writing ==========
  writing: [
    {
      title: "Mastery - Robert Greene",
      link: "https://www.amazon.com/Mastery-Robert-Greene/dp/014312417X",
    },
    {
      title: "Frankenstein - Mary Shelley",
      link: "https://en.wikipedia.org/wiki/Frankenstein",
    },
    {
      title: "Julius Caesar - Shakespeare",
      link: "https://www.amazon.com/Julius-Caesar-Folger-Shakespeare-Library/dp/0743482743/",
    },
    {
      title: "Flowers for Algernon - Daniel Keyes",
      link: "https://www.amazon.com/Flowers-Algernon-Daniel-Keyes/dp/0156030306/",
    },
    {
      title: "The Fault in Our Stars - John Green",
      link: "https://www.amazon.com/Fault-Our-Stars-John-Green/dp/1455869929/",
    },
    {
      title: "End Poem - Julian Gough",
      link: "https://theendpoem.com/",
    },
    // {
    //   title: "Rise and Fall of the 3rd Reich",
    //   link: "https://www.amazon.com/Rise-Fall-Third-Reich-ebook/dp/B07XD76H41/",
    // },
  ],

  //* ========== Films ==========
  films: [
    {
      title: "Hacksaw Ridge",
      link: "https://www.imdb.com/title/tt2119532/?ref_=nv_sr_srsg_1_tt_5_nm_2_in_0_q_hacksa",
    },
    {
      title: "Interstellar",
      link: "https://www.imdb.com/title/tt0816692/",
    },
    {
      title: "Dune II",
      link: "https://www.imdb.com/title/tt15239678/",
      citation: {
        number: 1,
        content: (
          <>
            Particularly, the{" "}
            <ChaosLink href="https://www.youtube.com/watch?v=pS8JQ4Q20M4">
              Harkonnen arena
            </ChaosLink>{" "}
            scene.
          </>
        ),
      },
    },
    {
      title: "Backrooms",
      link: "https://www.imdb.com/title/tt26657236/",
    },
    // {
    //   title: "Imitation Game",
    //   link: "https://www.imdb.com/title/tt2084970/",
    // },
    // {
    //   title: "The Pursuit of Happyness",
    //   link: "https://www.imdb.com/title/tt0454921/",
    // },
    // {
    //   title: "The Fault in our Stars",
    //   link: "https://www.imdb.com/title/tt2582846/",
    // },
    // {
    //   title: "Pride and Prejudice",
    //   link: "https://www.imdb.com/title/tt0414387/",
    // },
    {
      title: "Downfall",
      link: "https://www.imdb.com/title/tt0363163/",
    },
    {
      title: "The Last of Us",
      link: "https://www.imdb.com/title/tt3581920/",
    },
  ],

  //* ========== Places ==========
  places: [
    {
      title: "La Cabra, Soho",
      link: "https://us.lacabra.com/pages/soho",
    },
    {
      title: "Ichimiann, Torrance",
      link: "https://www.ichimiann.com/",
    },
    {
      title: "Blues Alley Club, DC",
      link: "https://www.bluesalley.com/",
    },
    {
      title: "Del Cerro Park, Palos Verdes",
      link: "",
    },
    {
      title: "The Huntington, San Marino",
      link: "https://www.huntington.org/",
    },
    {
      title: "Berth Coffee basement, Tokyo",
      link: "https://www.instagram.com/berthcoffee_tokyo/",
    },
  ],
};
