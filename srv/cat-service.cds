using my.bookshop as my from '../db/schema';

service CatalogService {
    entity Books @(restrict: [
        { grant: ['READ'], to: ['admin', 'reader'] },
        { grant: ['CREATE','UPDATE','DELETE'], to: ['admin'] }
    ]) as projection on my.Books;

    entity Authors as projection on my.Authors;

    entity Users as projection on my.Users;

    entity Orders @(restrict: [
        { grant: ['READ'], to: ['reader'] },
        { grant: ['CREATE'], to: ['reader'] },
        { grant: ['READ','CREATE','UPDATE','DELETE'], to: ['admin'] }
    ]) as projection on my.Orders;

    action register(name:String, email:String, password:String, roles:String) returns my.UserResult;
    action login(email:String, password:String) returns String;

    action orderBook(bookID: UUID, amount: Integer) returns my.orderBook;
    action cleanupOldBooks() returns String;
}
