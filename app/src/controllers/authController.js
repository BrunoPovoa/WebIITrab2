import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const register = async (req, res) => {
    const { name, email, cpf, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await prisma.usuario.create({
            data: { 
                name, 
                email, 
                cpf,
                password: hashedPassword
            }
        });

        res.redirect('/login');
    } catch (error) {
        console.error("Erro no cadastro:", error);
        res.render('signup', { error: "Erro ao cadastrar. Verifique se o Email ou CPF já existem." });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await prisma.usuario.findUnique({ where: { email } });

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user.id;
            req.session.userName = user.name;
            return res.redirect('/');
        }
        
        res.render('login', { error: "Credenciais inválidas" });
    } catch (error) {
        console.error(error);
        res.render('login', { error: "Erro interno no servidor" });
    }
};

export const logout = (req, res) => {
    req.session.destroy();
    res.redirect('/login');
};