import cds from '@sap/cds';
import auth from './srv/auth.js';

cds.on('bootstrap', app => {
    app.use(auth);
});