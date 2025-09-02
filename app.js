require("dotenv").config();
const express = require('express');
const path = require("path");
const app = express();
const Routes = require('./routes/indexRouter.js');
const passport = require("passport");
const session = require("express-session");
const pool = require('./storage/pgdb.js');
const PgSession = require("connect-pg-simple")(session);
const initilizePassport = require("./controller/localstratgy.js");



app.set('views', path.join(__dirname, "views"));  
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
    store: new PgSession({
        pool: pool,
        tableName: "session",
        createTableIfMissing: true,
        pruneSessionInterval: 60
    }),
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60}   //60 min
}));
initilizePassport(passport);
app.use(passport.initialize());
app.use(passport.session());

app.use('/', Routes);

const PORT = Number(process.env.PORT);
app.listen(PORT, () => console.log("Succesfully connected to " + PORT));