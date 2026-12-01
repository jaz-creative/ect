import { defineType, defineField } from "sanity"
import { AiOutlineTable } from "react-icons/ai"

export const tableType = defineType({
  name: "tableBlock", // Changed from 'table' to 'tableBlock'
  type: "object",
  title: "Table",
  icon: AiOutlineTable,
  fields: [
    defineField({
      name: "table",
      type: "table",
      description: "Add a table",
    }),
  ],
})
