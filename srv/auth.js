import cds from '@sap/cds';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export default (req, res, next) => {
    console.log('AUTH middleware called for:', req.method, req.url);

    if (req.method === 'OPTIONS') return next();

    const header = req.headers?.authorization || req.headers?.Authorization;
    if (!header || !header.startsWith('Bearer ')) {
        if (cds.context) cds.context.user = cds.User.ANONYMOUS;
        return next();
    }

    const token = header.slice(7);
    try { 
        const payload = jwt.verify(token, JWT_SECRET);
        let rolesArray = [];
        if (Array.isArray(payload.roles)) {
            rolesArray = payload.roles;
        } else if (typeof payload.roles === 'string') {
            rolesArray = payload.roles.split(',').map(r => r.trim());
        }

        const roleObj = {};
        rolesArray.forEach(role => { roleObj[role] = true; });

        const user = new cds.User({
            id: payload.id || payload.sub,
            roles: roleObj,
            _rawRoles: rolesArray
        });

        req.user = user;
        if (cds.context) cds.context.user = user;
    } catch (err) {
        console.log('AUTH impl - token verify failed:', err.message);
        if (cds.context) cds.context.user = cds.User.ANONYMOUS;
    }
    next();
};
