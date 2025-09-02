const LocalStrategy = require('passport-local').Strategy;
const db = require("../storage/query.js");
const bcrypt = require("bcryptjs");

function initilizePassport(passport) {
    passport.use(new LocalStrategy(async (username, password, done) => {
        try {
            const rows = await db.getUsernamePasswordAndId(username);
            const user = rows[0];
            const match = await bcrypt.compare(password, user.password);
            if(!user) {
                return done(null, false, {message: "There is no username like this"});
            }
            if(!match) {
                return done(null, false, {message: "Wrong password"});
            }

            return done(null, user);
        } catch(err) {
            return done(err);
        }
    }));

    passport.serializeUser((user, done) => {
        done(null, user.userid);
    })

    passport.deserializeUser(async (id, done) => {
        try {
            const rows = await db.getUserById(id);
            return done(null, rows[0]);
        } catch(err) {
            return done(err);
        }
    })
}

module.exports = initilizePassport;