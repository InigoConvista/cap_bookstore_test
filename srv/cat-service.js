import cds from '@sap/cds';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const JWT_SECRET = process.env.JWT_SECRET;

export default (srv) => {
    const { Books, Users, Orders } = srv.entities;

    srv.on('register', async (req) => {
        const { name, email, password, roles } = req.data;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await INSERT.into('my.bookshop.Users').entries({ 
            ID: cds.utils.uuid(), 
            name, 
            email, 
            password: hashedPassword, 
            roles 
        });
        return { ID: user.ID, name, email, roles };
    });

    srv.on('login', async (req) => {
        const { email, password } = req.data;
        const user = await SELECT.one.from('my.bookshop.Users').where({ email });
            if (!user) return req.error(401, 'User not found');
        const matchedUser = await bcrypt.compare(password, user.password);
            if (!matchedUser) return req.error(401, 'Invalid password');
        
        let rolesArray = [];
            if (Array.isArray(user.roles)) {
                rolesArray = user.roles;
            } else if (typeof user.roles === 'string') {
                rolesArray = user.roles.split(',').map(r => r.trim());
            } else if (user.roles) {
                rolesArray = [String(user.roles)];
            }

            const token = jwt.sign(
                { id: user.ID, roles: rolesArray },
                JWT_SECRET,
                { expiresIn: '1h' }
            );

            return { token };
    });

    srv.before('READ', 'Books', (req) => {
        console.log('DEBUG AUTH');
        console.log('User ID:', cds.context.user.id);
        console.log('User roles:', cds.context.user._rawRoles);
        console.log('is admin?', cds.context.user.is('admin'));
    });

    srv.on('READ', 'Books', async (req) => {
        const books = await SELECT.from('my.bookshop.Books');
        req.reply(books);
    });

    srv.on('CREATE', 'Books', async(req) => {
        if (req.data.stock < 0) {
            req.error(400, 'Invalid stock value');
        }
    });

    srv.after('UPDATE', 'Books', (req) => {
        console.log(`Book ${req.data.ID} stock changed to ${req.data.stock}`);
    });

    srv.on('orderBook', async (req) => {
    const { bookID, amount } = req.data;

    // Buscar el libro por ID
    const book = await SELECT.one.from(Books).where({ ID: bookID });
    if (!book) return req.error(404, `Book with ID ${bookID} not found`);

    // Validar stock
    if (book.stock < amount) {
      return req.error(400, `Insufficient stock for book "${book.title}"`);
    }

    // Crear orden
    const newOrder = {
      ID: cds.utils.uuid(),
      book_ID: book.ID,
      user_ID: req.user.id,
      amount,
      createdAt: new Date()
    };
    await INSERT.into(Orders).entries(newOrder);

    // Actualizar stock
    await UPDATE(Books).set({ stock: book.stock - amount }).where({ ID: bookID });

    // Respuesta
    return {
      ID: newOrder.ID,
      title: book.title,
      amount,
      remainingStock: book.stock - amount
    };
  });

    srv.on('stockAvailable', async (req) => {
        const book = await SELECT.one.from(Books).where({ ID: req.data.bookID });
        return book ? book.stock > 0 : 'no stock available';
    })

    srv.on('cleanupOldBooks', async () => {
    await DELETE.from('my.bookshop.Books').where(`ID in ('111','222','333')`);
    return 'Deleted';
});

}