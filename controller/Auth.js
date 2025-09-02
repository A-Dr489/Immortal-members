const db = require("../storage/query.js");
const { body, validationResult} = require("express-validator");
const bcrypt = require("bcryptjs");

const validateRegister = [
    body("fname").trim()
    .isAlpha().withMessage("Numbers in First name are not allowed")
    .notEmpty().withMessage("First name is required")
    .isLength({min: 2, max: 20}).withMessage("First Name must be 2 - 20 character"),
    body("lname").trim()
    .isAlpha().withMessage("Numbers in Last name are not allowed")
    .notEmpty().withMessage("Last name is required")
    .isLength({min: 2, max: 20}).withMessage("Last Name must be 2 - 20 character"),
    body("username").trim()
    .notEmpty().withMessage("Username name is required")
    .isLength({min: 2, max: 20}).withMessage("Username Name must be 2 - 20 character")
    .custom(async (value) => {
        const user = await db.getUsernameByUsername(value);
        if(user[0]) {
            return Promise.reject("This username already exsist");
        }
    }),
    body("email").trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("This is not a valid email")
    .custom(async (value) => {
        const email = await db.getUserByEmail(value);
        if(email[0]) {
            return Promise.reject("This Email already exsist");;
        }
    }),
    body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({min: 8, max: 20}).withMessage("Password must be 8 - 20 character")
    .custom((value, { req }) => {
        if(value !== req.body.confPassword) {
            throw new Error("Passwords are not matching");
        } else {
            return true;
        }
    }) 
];

const validateLogin = [
    body("username")
    .notEmpty().withMessage("Username name is required")
    .isLength({min: 2, max: 20}).withMessage("Username Name must be 2 - 20 character")
    .custom(async (value) => {
        const user = await db.getUsernameByUsername(value);
        if(!user[0]) {
            return Promise.reject("This username doesn't exsist");
        }
    }),
    body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({min: 8, max: 20}).withMessage("Password must be 8 - 20 character")
]

exports.getLogin = (req, res) => {
    res.render("login", {user: req.user, errors: [], realError: req.session.messages});
    req.session.messages = [];
}

exports.postLogin = [validateLogin, (req, res, next) => {
    const error = validationResult(req);
    if(!error.isEmpty()) {
        return res.status(400).render('login', {user: req.user, errors: error.array(), realError: []})
    }
    next();
}]

exports.getRegister = (req, res) => {
    res.render("register", {user: req.user, oldData: req.body, errors: []});
}

exports.postRegister = [validateRegister, async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).render("register", {user: req.user, oldData: req.body, errors: errors.array()});
    }
    try {
        const { fname, lname, username, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.addUser(fname, lname, username, email, hashedPassword);
        res.redirect('/login');
    } catch(err) {
        res.send("Something went wrong with the database");
    }
}];

exports.getLogout = (req, res) => {
    req.logout((error) => {
        if(error) {
            res.send("Something went wrong when logging out!");
        } else {
            res.redirect('/');
        }
    })
}