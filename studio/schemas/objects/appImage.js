export default {
  name: "appImage",
  title: "Image",
  type: "image",
  fields: [
    {
      // Read by screen readers and shown if the image fails to load. Leave
      // empty only for purely decorative images.
      name: "alt",
      title: "Alt text",
      description: "Describe what the image shows, for people who can't see it.",
      type: "string",
    },
    {
      name: "caption",
      title: "Caption",
      type: "string",
    },
  ],
  options: { hotspot: true },
}
