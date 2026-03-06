const { GridFSBucket, ObjectId } = require('mongodb');
const mongoose = require('mongoose');

// Validação simples de MIME permitido (imagem)
const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp']);

exports.enviar = async (req, res) => {
  // Corrigida a quebra de linha na string
  if (!req.file) {
    return res.status(400).json({ erro: 'Nenhum arquivo enviado' });
  }

  // Adicionada a chave de fechamento do if que estava faltando
  if (!TIPOS_PERMITIDOS.has(req.file.mimetype)) {
    return res.status(415).json({ erro: 'Tipo de arquivo não suportado' });
  }

  try {
    // Corrigido 'mong oose' e fechado o objeto de opções
    const bucket = new GridFSBucket(mongoose.connection.db, { 
      bucketName: 'imagens' 
    });

    // Fechado o objeto de opções do upload stream
    const uploadStream = bucket.openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
      metadata: { usuarioId: req.usuarioId }
    });

    // Fechados os parênteses e chaves do callback e do res.json
    uploadStream.end(req.file.buffer, () => {
      res.status(201).json({
        fileId: uploadStream.id.toString(),
        filename: uploadStream.filename,
        contentType: req.file.mimetype
      });
    });

  } catch (err) { // Adicionada a chave de abertura do catch
    // Corrigido 'e rr.message'
    res.status(500).json({ erro: 'Falha no upload', detalhe: err.message });
  }
};

exports.baixar = async (req, res) => {
  try {
    // Fechado o objeto de opções
    const bucket = new GridFSBucket(mongoose.connection.db, { 
      bucketName: 'imagens' 
    });

    const fileId = new ObjectId(req.params.id);

    // Linha totalmente limpa das duplicações de "const files = await..."
    const files = await mongoose.connection.db.collection('imagens.files').find({ _id: fileId }).toArray();

    // Removida a duplicação do if
    if (!files.length) {
      return res.status(404).send('Arquivo não encontrado');
    }

    // Removidas as duplicações e erros nas strings de cabeçalho
    res.setHeader('Content-Type', files[0].contentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${files[0].filename}"`);

    // Removidas as duplicações no encadeamento de métodos do stream
    bucket.openDownloadStream(fileId)
      .on('error', () => res.status(404).end())
      .pipe(res);

  } catch (err) { // Removida a duplicação do bloco catch
    res.status(400).send('ID inválido');
  }
};