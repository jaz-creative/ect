import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {BiFile, BiHome, BiUser, BiWrench, BiNews, BiRecycle} from 'react-icons/bi'

export default {
  structure: (S, context) =>
    S.list()
      .title('Peninsula Energy CMS')
      .items([
        S.listItem()
          .title('Home Page')
          .id('home')
          .icon(BiHome)
          .child(S.document().schemaType('home').documentId('home')),

        orderableDocumentListDeskItem({
          type: 'page',
          title: 'Pages',
          id: 'orderable-pages',
          icon: BiFile,
          S,
          context,
        }),

        orderableDocumentListDeskItem({
          type: 'team',
          title: 'Team',
          id: 'orderable-team',
          icon: BiUser,
          S,
          context,
        }),

        orderableDocumentListDeskItem({
          type: 'blog',
          title: 'Blog Posts',
          id: 'orderable-blog',
          icon: BiNews,
          S,
          context,
        }),

        ...S.documentTypeListItems().filter((listItem) => [].includes(listItem.getId())),
        S.divider(),

        // Freestyle sections saved for reuse. Editing one updates every page
        // that references it, so it lives below the divider with the other
        // site-wide settings rather than beside the page content.
        S.listItem()
          .title('Freestyle Patterns')
          .icon(BiRecycle)
          .schemaType('freestylePattern')
          .child(S.documentTypeList('freestylePattern').title('Freestyle Patterns')),

        S.listItem()
          .title('Settings')
          .icon(BiWrench)
          .child(S.document().schemaType('settings').documentId('settings')),
        S.documentTypeListItem('navigation'),
      ]),
}
