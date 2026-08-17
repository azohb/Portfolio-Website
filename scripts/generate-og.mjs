// Renders the social share card to `public/og.png`. Run with `npm run og`
// after changing the name, status or palette below.
//
// Why this is a script and not `app/opengraph-image.tsx`: the file convention
// emits an extensionless `out/opengraph-image`, and GitHub Pages types files by
// extension alone — the crawlers at LinkedIn, Facebook and X all drop an image
// served as octet-stream. A committed `.png` is served as `image/png`.

import { writeFile } from "node:fs/promises";
import { createElement as h } from "react";
// `next/og.js`, not `next/og`: plain Node resolves the subpath literally here,
// without the bundler's extension handling.
import { ImageResponse } from "next/og.js";

// Duplicated from the globals.css tokens: Satori resolves no CSS variables.
const bg = "#0b0f0e";
const text = "#e8edea";
const secondary = "#8a9691";
const accent = "#4ade80";
const border = "#1f2724";

const name = "Zohaib Ali";
const status = "Engineering at Kainos";
const domain = "zohaib.technology";
const stack = "TypeScript · Next.js · Postgres · Azure";

const row = (style, children) =>
  h("div", { style: { display: "flex", ...style } }, children);

const image = new ImageResponse(
  h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: bg,
        padding: 80,
        borderTop: `8px solid ${accent}`,
      },
    },
    [
      row({ fontSize: 26, color: secondary, key: "status" }, status),

      h(
        "div",
        { style: { display: "flex", flexDirection: "column" }, key: "title" },
        [
          row(
            {
              fontSize: 104,
              lineHeight: 1.05,
              color: text,
              letterSpacing: "-0.03em",
              key: "name",
            },
            name,
          ),
          row(
            {
              fontSize: 104,
              lineHeight: 1.05,
              color: accent,
              letterSpacing: "-0.03em",
              key: "role",
            },
            "Software Engineer",
          ),
        ],
      ),

      row(
        {
          justifyContent: "space-between",
          alignItems: "flex-end",
          borderTop: `2px solid ${border}`,
          paddingTop: 28,
          fontSize: 26,
          color: secondary,
          key: "footer",
        },
        [row({ key: "domain" }, domain), row({ key: "stack" }, stack)],
      ),
    ],
  ),
  { width: 1200, height: 630 },
);

await writeFile("public/og.png", Buffer.from(await image.arrayBuffer()));
console.log("wrote public/og.png");
