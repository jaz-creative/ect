export default {
  name: "card",
  title: "Card",
  type: "object",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
    },
    {
      name: "content",
      title: "Content",
      type: "content",
    },
    {
      name: "image",
      title: "Image",
      type: "image",
      fields: [{ name: "alt", title: "Alt Text", type: "string" }],
    },
    {
      name: "button",
      title: "Button",
      type: "button",
    },
  ],
}
