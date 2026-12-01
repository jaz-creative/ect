export default {
  name: "mediaContent",
  title: "Media Content",
  type: "object",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "contentType",
      title: "Content Type",
      type: "string",
      options: {
        list: [
          { title: "Video", value: "video" },
          { title: "Article", value: "article" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: "externalLink",
      title: "External Link",
      type: "url",
      validation: (Rule) =>
        Rule.required().uri({
          scheme: ["http", "https"],
        }),
    },
    {
      name: "thumbnailImage",
      title: "Thumbnail Image",
      type: "image",
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: "publishedDate",
      title: "Published Date",
      type: "date",
      options: {
        dateFormat: "YYYY-MM-DD",
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    },
  ],
  preview: {
    select: {
      title: "title",
      media: "thumbnailImage",
      contentType: "contentType",
      date: "publishedDate",
    },
    prepare({ title, media, contentType, date }) {
      return {
        title,
        subtitle: `${contentType === "video" ? "🎬 Video" : "📄 Article"} - ${date ? new Date(date).toLocaleDateString() : "No date"}`,
        media,
      }
    },
  },
}
