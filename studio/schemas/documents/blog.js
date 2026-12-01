import { orderRankField } from "@sanity/orderable-document-list"
import { asyncSlugifier } from "../utils/asyncSlugifier"

export default {
  name: "blog",
  title: "Blogs",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().min(5).max(100),
    },
    {
      name: "slug",
      type: "slug",
      options: {
        source: (doc, options) => ({ doc, options }),
        slugify: asyncSlugifier, // you'll define this in a minute
      },
    },
    {
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "images",
      title: "Images",
      description: "Cover Image is the first image in the list",
      type: "array",
      of: [{ type: "appImage" }],
    },
    {
      name: "hideImage",
      title: "Hide Image on Blog Page?",
      type: "boolean",
      initialValue: false,
      description: "Use when embedding a youtube video in the body content",
    },
    {
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      validation: (Rule) => Rule.max(200),
    },
    {
      name: "body",
      title: "Body",
      type: "content",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "featured",
      title: "Featured Aritlce?",
      type: "boolean",
      initialValue: false,
    },

    {
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        layout: "tags",
      },
    },
    orderRankField({ type: "blog" }),
  ],
  preview: {
    select: {
      title: "title",
      media: "image",
    },
    prepare(selection) {
      return {
        title: selection.title,
      }
    },
  },
}
