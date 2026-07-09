/**
 * ─────────────────────────────────────────────────────────────
 *  YOUR FIRST ISSUE
 * ─────────────────────────────────────────────────────────────
 * Write your newsletter here, then publish it with:
 *
 *     npm run issue:publish
 *
 * Block types you can use:
 *   heading  — a section title
 *   text     — a paragraph
 *   quote    — a pull-quote
 *   callout  — a highlighted note
 *   image    — { url, alt }
 *   divider  — a horizontal rule
 *
 * This file is the stand-in for the visual Block Editor until it ships.
 */

export interface ContentBlock {
  type: "heading" | "text" | "quote" | "callout" | "image" | "divider";
  text?: string;
  url?: string;
  alt?: string;
}

export interface ContentArticle {
  title: string;
  slug: string;
  excerpt: string;
  blocks: ContentBlock[];
}

export interface ContentIssue {
  title: string;
  subtitle: string;
  slug: string;
  articles: ContentArticle[];
}

export const issue: ContentIssue = {
  title: "July at Acme",
  subtitle: "Half-year results, three new faces, and where we're heading.",
  slug: "july-2026",

  articles: [
    {
      title: "A note from Priya",
      slug: "a-note-from-priya",
      excerpt: "Six months in, and the thing I keep coming back to is the pace.",
      blocks: [
        {
          type: "text",
          text: "Six months in, and the thing I keep coming back to is the pace. Not how fast we moved — teams move fast all the time and it means very little. What struck me is how rarely we had to redo anything.",
        },
        {
          type: "quote",
          text: "Speed without rework is the only speed that compounds.",
        },
        {
          type: "text",
          text: "That's a credit to the way this team makes decisions: slowly at the start, then all at once. Keep doing that.",
        },
        {
          type: "callout",
          text: "Half-year results are below. Short version: we're ahead on revenue, behind on hiring, and exactly where we planned on product.",
        },
      ],
    },
    {
      title: "Meet the people who joined this month",
      slug: "new-joiners-july",
      excerpt: "Three new colleagues across engineering, design, and support.",
      blocks: [
        { type: "heading", text: "Welcome aboard" },
        {
          type: "text",
          text: "Three people joined us this month. Say hello when you see them — the first fortnight is always the strangest.",
        },
        { type: "divider" },
        {
          type: "text",
          text: "Add your joiners here, with a sentence each. People read this section more than any other.",
        },
      ],
    },
  ],
};
