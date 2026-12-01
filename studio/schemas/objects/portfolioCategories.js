import { orderRankField } from "@sanity/orderable-document-list"

export default {
  name: "portfolioCategories",
  title: "Portfolio categories",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
    },
    {
      name: "image",
      title: "Image",
      type: "image",
    },
    {
      name: "slug",
      title: "Slug",
      type: "reference",
      to: [{ type: "page" }],
    },
    orderRankField({ type: "portfolioCategories" }),
  ],
}
