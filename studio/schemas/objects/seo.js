export default {
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
    },
    {
      name: "description",
      title: "Description",
      type: "text",
    },
    {
      name: "canonical",
      title: "Canonical",
      type: "string",
    },
    {
      name: "openGraph",
      title: "Open graph",
      type: "object",
      fields: [
        {
          name: "url",
          title: "Url",
          type: "string",
        },
        {
          name: "title",
          title: "Title",
          type: "string",
        },
        {
          name: "description",
          title: "Description",
          type: "text",
        },
        {
          name: "images",
          title: "Images",
          type: "array",
          of: [{ type: "image" }],
        },
        {
          name: "site_name",
          title: "Site name",
          type: "string",
        },
      ],
    },
    {
      name: "twitter",
      title: "Twitter",
      type: "object",
      fields: [
        {
          name: "handle",
          title: "Handle",
          type: "string",
        },
        {
          name: "site",
          title: "Site",
          type: "string",
        },
        {
          name: "cardType",
          title: "Card type",
          type: "string",
        },
      ],
    },
  ],
}
