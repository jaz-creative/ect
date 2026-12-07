import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {BiFile, BiFolder, BiHome, BiWrench, BiRecycle} from 'react-icons/bi'
import {DOCUMENT_CATEGORIES} from './schemas/documents/investorDocument'

export default {
  structure: (S, context) =>
    S.list()
      .title('ECT')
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

        // Reports, presentations and meeting papers for /investors/reports.
        S.listItem()
          .title('Investor documents')
          .icon(BiFolder)
          .child(
            S.list()
              .title('Investor documents')
              .items([
                S.listItem()
                  .title('All documents')
                  .child(
                    S.documentTypeList('investorDocument')
                      .title('All documents')
                      .defaultOrdering([{field: 'date', direction: 'desc'}]),
                  ),
                S.divider(),
                ...DOCUMENT_CATEGORIES.map(({title, value}) =>
                  S.listItem()
                    .title(title)
                    .id(`docs-${value}`)
                    .child(
                      S.documentList()
                        .title(title)
                        .schemaType('investorDocument')
                        .filter('_type == "investorDocument" && category == $category')
                        .params({category: value})
                        .defaultOrdering([{field: 'date', direction: 'desc'}])
                        .initialValueTemplates([
                          S.initialValueTemplateItem(`investorDocument-${value}`),
                        ]),
                    ),
                ),
              ]),
          ),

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
