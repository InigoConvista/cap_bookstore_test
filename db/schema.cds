namespace my.bookshop;

entity Books {
        key ID: UUID;
            title: String(111);
                stock: Integer;
                    author: Association to Authors;
                        genre: Genre;
                            price: Price;
}

entity Authors {
        key ID: UUID;
            name: String(111);
                books: Composition of many Books on books.author = $self;
}

entity Users {
        key ID: UUID;
            name : String(50);
                email: String(100);
                    password: String(255);
                        roles: String(10);
}

entity Orders {
        key ID: UUID;
            book: Association to Books;
                user: Association to Users;
                    amount: Integer;
                        createdAt: DateTime;
}



type Genre: Integer enum {
        fiction = 1;
            non_fiction = 2;
                educational = 3;
}

type Price {
        amount : Decimal;
            currency: String(3);
}

type UserResult {
        ID : UUID;
            name: String(50);
                email: String(100);
                    roles: String(10);
}

type orderBook {
        ID: UUID;
            title: String;
                amount: Integer;
                    remainingStock: Integer;
}
