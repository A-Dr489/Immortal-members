const db = require("../storage/query.js");
const { body, validationResult} = require("express-validator");
const bcrypt = require("bcryptjs");

const validateNewPost = [
    body("title")
    .notEmpty().withMessage("Title is required")
    .isLength({min: 2, max: 250}).withMessage("Title should be between 2 - 250 character")
    .custom(async (value) => {
        const rows = await db.getPostByTitle(value);
        const post = rows[0];
        if(post) {
            return Promise.reject("This title already exsist, make something new 💀");
        }
    }),
    body("msg")
    .notEmpty().withMessage("Message is required"),
    body("code")
    .notEmpty().withMessage("Code is required")
    .isLength({min: 6, max: 22}).withMessage("code must be between 6 - 22")
    .custom(async (value, { req }) => {
        const rows = await db.getPostByTitle(req.body.title);
        const post = rows[0];
        if(post) {
            const match = await bcrypt.compare(value, post.code);
            if(match) {
                return Promise.reject("This code already exsist");
            }
        }
    })
];

const validateJoin = [
    body("clubTitle")
    .notEmpty().withMessage("Title is required")
    .isLength({min: 2, max: 250}).withMessage("Title should be between 2 - 250 character")
    .custom(async (value) => {
        const rows = await db.getPostByTitle(value);
        const post = rows[0];
        if(!post) {
            return Promise.reject("This title does not exsist");
        }
    }),
    body("clubCode")
    .notEmpty().withMessage("Code is required")
    .isLength({min: 6, max: 22}).withMessage("code must be between 6 - 22")
]

exports.homeController = async (req, res) => {
    try{
        const rows = await db.getPostsJoinUser();
        let alloweda;
        let isAdmin;
        if(!req.user) {
           alloweda = []; 
        } else {
            alloweda = await db.getAllowedPost(req.user.userid);
            isAdmin = await db.isAdmin(req.user.userid);
        }
        res.render('index', {user: req.user, posts: rows, allowed: alloweda, isAdmin: isAdmin});
    } catch(err) {
        res.send("Something went wrong with the database (index)");
    }
}

exports.getNewController = (req, res) => {
    if(!req.user) {
        res.redirect("/login");
    } else {
        res.render("newPost", {user: req.user, errors: []});
    }
}

exports.postNewController = [validateNewPost, async (req, res) => {
    const errors = validationResult(req)
    if(!errors.isEmpty()) {
        return res.status(400).render("newPost", {user: req.user, errors: errors.array()})
    }
    const { msg, title, code } = req.body;
    const hashedCode = await bcrypt.hash(code, 10);
    const date = new Date();
    const formatedDate = `${date.getFullYear()}-${(date.getMonth() + 1)}-${date.getDate()}, ${date.getHours()}:${date.getMinutes()}`;
    try {
        await db.addPost(msg, title, hashedCode, req.user.userid, formatedDate);
        res.redirect('/');
    } catch(err) {
        res.send("Something went wrong with adding data to the database (new)");
    }
}];

exports.getJoin = (req, res) => {
    if(!req.user) {
        res.redirect("/login");
    } else {
        res.render("joinClub", {user: req.user, errors: []});
    }
}

exports.postJoin = [validateJoin, async (req, res) => {
    if(!req.user) {
        res.redirect("/login");
    } else {
        const errors = validationResult(req);
        if(!errors.isEmpty()) {
            return res.status(400).render("joinClub", {user: req.user, errors: errors.array()});
        }
        try {
            const { clubTitle, clubCode } = req.body;
            const rows = await db.getPostByTitle(clubTitle);
            const post = rows[0];
            if(post) {
                const match = await bcrypt.compare(clubCode, post.code);
                if(match) {
                    await db.addMemberToClub(req.user.userid, post.postid);
                    return res.redirect("/");
                } else {
                    const add = {msg: "Code doesn't match with the title"}
                    return res.status(400).render("joinClub", {user: req.user, errors: [add]});
                }
            }
        } catch(error) {
            res.send("Something went wrong with the database (join)")
        }
    }
    
}]

exports.postDelete = async (req, res) => {
    if(req.user) {
        const isAdmin = db.isAdmin(req.user.userid);
        if(isAdmin) {
            await db.deletePost(req.params.id);
            return res.redirect('/');
        } else {
            return res.send("Permission denied");
        }
    } else {
        return res.send("Permission denied");
    }
}