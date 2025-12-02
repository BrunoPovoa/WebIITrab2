import { PrismaClient } from '@prisma/client';
import formidable from 'formidable';
import fs from 'fs';

const prisma = new PrismaClient();

export const listPosts = async (req, res) => {
    //Paginação
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    //Ordenação
    let orderBy;
    if (req.query.sort === 'likes') {
        orderBy = { likes: 'desc' };
    } else {
        orderBy = { createdAt: 'desc' };
    }

    const postagens = await prisma.postagem.findMany({
        skip: skip,
        take: limit,
        orderBy: orderBy,
        include: { autor: true }
    });

    res.render('home', {
        images: postagens,
        user: req.session.userId ? { name: req.session.userName } : null,
        page: page,
        sort: req.query.sort || 'date'
    });
};

export const createPost = (req, res) => {
    if (!req.session.userId) return res.redirect('/login');

    const form = formidable({
        uploadDir: "./public/uploads",
        keepExtensions: true,
        createDirsFromUploads: true
    });

    form.parse(req, async (err, fields, files) => {
        if (err) return res.status(500).send("Erro no upload");

        const titulo = Array.isArray(fields.title) ? fields.title[0] : fields.title;
        const descricao = Array.isArray(fields.description) ? fields.description[0] : fields.description;
        const file = Array.isArray(files.imagem) ? files.imagem[0] : files.imagem;

        if (!file) return res.status(400).send("Imagem obrigatória");

        try {
            await prisma.postagem.create({
                data: {
                    titulo: titulo,
                    descricao: descricao,
                    imagemUrl: file.newFilename,
                    autorId: req.session.userId
                }
            });
            res.redirect('/');
        } catch (error) {
            console.error(error);
            res.status(500).send("Erro ao salvar no banco");
        }
    });
};

export const likePost = async (req, res) => {
    const { id } = req.params;
    const { page, sort } = req.query; 

    try {
        await prisma.postagem.update({
            where: { id: parseInt(id) },
            data: { likes: { increment: 1 } }
        });
        res.redirect(`/?page=${page || 1}&sort=${sort || 'date'}`);
        
    } catch (error) {
        console.error(error);
        res.redirect('/');
    }
};

// export const deletePost = async (req, res) => {
//     const { id } = req.params;
//     const userId = req.session.userId;

//     try {
//         const post = await prisma.postagem.findUnique({
//             where: { id: parseInt(id) }
//         });

//         if (!post) return res.status(404).send("Post não encontrado");

//         if (post.autorId !== userId) {
//             return res.status(403).send("Você não tem permissão para apagar este post.");
//         }

//         await prisma.postagem.delete({
//             where: { id: parseInt(id) }
//         });

//         res.redirect('/');
//     } catch (error) {
//         console.error(error);
//         res.status(500).send("Erro ao excluir post");
//     }
// };