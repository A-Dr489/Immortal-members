const { Router } = require("express");
const Route = Router();
const indexController = require("../controller/indexController.js");
const authController = require("../controller/Auth.js");
const passport = require("passport");


Route.get('/', indexController.homeController);
Route.get('/login', authController.getLogin);
Route.get('/register', authController.getRegister);
Route.post('/register', authController.postRegister);
Route.post('/login', authController.postLogin, passport.authenticate("local", {
    successRedirect: '/',
    failureRedirect: '/login',
    failureMessage: true
}));
Route.get('/logout', authController.getLogout);
Route.get('/new', indexController.getNewController);
Route.post('/new', indexController.postNewController);
Route.get('/join', indexController.getJoin);
Route.post('/join', indexController.postJoin);
Route.post('/delete/:id', indexController.postDelete);

module.exports = Route;