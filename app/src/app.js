import express from 'express';
import session from 'express-session';
import logger from './middlewares/logger.js';
import * as authController from './controllers/authController.js';
import * as postController from './controllers/postController.js';

const app = express();
const PORT = 3000;

// Configurações
app.set("view engine", "ejs");
app.set("views", "./src/views");
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

//Middleware de Logs
app.use(logger);

//Sessão
app.use(session({
    secret: 'segredo-super-secreto',
    resave: false,
    saveUninitialized: false
}));

// ROTAS

// Home
app.get('/', postController.listPosts);

// Login e Registro
app.get('/login', (req, res) => res.render('login'));
app.post('/login', authController.login);
app.get('/signup', (req, res) => res.render('signup'));
app.post('/signup', authController.register);
app.get('/logout', authController.logout);

// Publicar
app.get('/publish', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    res.render('publish');
});
app.post('/publish', postController.createPost);

// Like
app.post('/post/:id/like', postController.likePost);

app.use((req, res) => {
    res.status(404).send("NOT FOUND");
});

app.listen(PORT, () => {
    console.log(`ESCUTANDO NA PORTA ${PORT}`);
});