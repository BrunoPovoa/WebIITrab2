import { PrismaClient } from '@prisma/client';

// inicializa o client
const prisma = new PrismaClient({
    // mostra no console as queries feitas
    log: ['query', 'info', 'warn', 'error'],
});


const insereUsuario = async ({name, email, password, cpf}) => {
    const usuario = await prisma.usuario.create({
        data: {
            name,
            email,
            password,
            cpf
        }
    });
    console.log(usuario);
};

const buscaUsuarios = async () => {
    const usuarios = await prisma.usuario.findMany();
    console.log(usuarios);
}

// const main = async () => {

// };

main();