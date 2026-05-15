using CatalogService from './cat-service';

annotate CatalogService.Books with @(
    UI.HeaderInfo: {
        TypeName: 'Book',
        TypeNamePlural: 'Books',
        Title: { Value: title }
    },
    UI.LineItem: [
        { Value: title, Label: 'Title' },
        { Value: genre, Label: 'Genre' },
        { Value: stock, Label: 'Stock' },
        { Value: price_amount, Label: 'Price' },
        { Value: price_currency, Label: 'Currency' }
    ],
    UI.FieldGroup #GeneralInfo: {
        Label: 'General Information',
        Data: [
            { Value: title, Label: 'Title' },
            { Value: genre, Label: 'Genre' },
            { Value: stock, Label: 'Stock' },
            { Value: price_amount, Label: 'Price' },
            { Value: price_currency, Label: 'Currency' }
        ]
    },
    UI.Facets: [
        {
            $Type: 'UI.ReferenceFacet',
            Label: 'General Info',
            Target: '@UI.FieldGroup#GeneralInfo'
        }
    ]
);