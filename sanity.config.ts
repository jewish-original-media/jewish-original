"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  name: "jewishOriginalDevelopment",
  title: "Jewish Original Media",
  // Hosted by Sanity at https://jewishoriginal.sanity.studio (npm run studio:deploy).
  // Project ID and dataset are public configuration.
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "ijrhuwb0",
  dataset: process.env.SANITY_STUDIO_DATASET || "development",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
});
