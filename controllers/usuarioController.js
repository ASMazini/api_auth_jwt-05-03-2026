const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registrar = async (req, res) => {
  const { nome, email, senha } = req.body;
  
  try {
    const senhaHash = bcrypt.hashSync(senha, 10);
    const usuario = new Usuario({ nome, email, senhaHash });
    await usuario.save();
    
    res.status(201).json({ mensagem: 'Usuário criado' });
  } catch (err) { // Chave de abertura do catch adicionada
    // Erro comum: email duplicado → trate 11000 (duplicate)
    if (err.code === 11000) {
      return res.status(409).json({ mensagem: 'Email já cadastrado' });
    }
    
    // Corrigido o espaço no meio da palavra 'json'
    res.status(500).json({ mensagem: 'Erro ao registrar', detalhe: err.message });
  } // Chave de fechamento do catch adicionada
};

exports.login = async (req, res) => {
  const { email, senha } = req.body;
  
  try {
    const usuario = await Usuario.findOne({ email });
    
    // Corrigido 'm ensagem' e a quebra de linha na string
    if (!usuario) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado' });
    }
    
    const senhaValida = bcrypt.compareSync(senha, usuario.senhaHash);
    
    // Corrigida a quebra de linha na string
    if (!senhaValida) {
      return res.status(401).json({ mensagem: 'Senha incorreta' });
    }
    
    // Corrigido o fechamento dos parênteses do jwt.sign
    const token = jwt.sign(
      { id: usuario._id }, 
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    res.json({ token });
  } catch (err) { // Chave de abertura do catch adicionada
    res.status(500).json({ mensagem: 'Erro ao autenticar', detalhe: err.message });
  } // Chave de fechamento do catch adicionada
};