const pool = require('./pgdb.js');

async function getUsernameByUsername(query) {
    const { rows } = await pool.query("SELECT username FROM users WHERE LOWER(username)=LOWER(($1))", [query]);
    return rows;
}

async function getUsernamePasswordAndId(query) {
    const { rows } = await pool.query("SELECT userid, username, password FROM users WHERE LOWER(username)=LOWER(($1))", [query]);
    return rows;
}

async function getUserByEmail(query) {
    const { rows } = await pool.query("SELECT email FROM users WHERE email=($1)", [query]);
    return rows; 
}

async function getUserById(query) {
    const { rows } = await pool.query("SELECT * FROM users WHERE userid=($1)", [query]);
    return rows;
}

async function addUser(fname, lname, username, email, password) {
    await pool.query("INSERT INTO users (fname, lname, username, email, password) VALUES(($1), ($2), ($3), ($4), ($5))", [fname, lname, username, email, password]);
}

async function addPost(msg, title, code, userid, date) {
    await pool.query("INSERT INTO posts (msg, title, code, userid, date) VALUES(($1), ($2), ($3), ($4), ($5))", [msg, title, code, userid, date])
}

async function getPostsJoinUser() {
    const { rows } = await pool.query("SELECT * FROM posts INNER JOIN users on posts.userid=users.userid");
    return rows;
}

async function getPostByTitle(query) {
    const { rows } = await pool.query("SELECT postid, title, code FROM posts WHERE title=($1)", [query]);
    return rows;
}

async function addMemberToClub(userid, postid) {
    await pool.query("INSERT INTO postmembers (userid, postid) VALUES(($1), ($2))", [userid, postid]);
}

async function getAllowedPost(query) {
    const { rows } = await pool.query("SELECT * FROM postmembers WHERE userid=($1)", [query]);
    return rows;
}

async function isAdmin(query) {
    const { rows } = await pool.query("SELECT * FROM admin WHERE userid=($1)", [query]);
    if(!rows[0]) {
        return false;
    } else {
        return true;
    }
}

async function deletePost(query) {
    await pool.query("DELETE FROM posts WHERE postid=($1)", [query]);
}

module.exports = {
    getUsernameByUsername,
    getUsernamePasswordAndId,
    getUserByEmail,
    getUserById,
    addUser,
    addPost,
    getPostsJoinUser,
    getPostByTitle,
    addMemberToClub,
    getAllowedPost,
    isAdmin,
    deletePost
}