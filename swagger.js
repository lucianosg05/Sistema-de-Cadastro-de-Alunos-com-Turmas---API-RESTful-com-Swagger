const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sistema de Cadastro de Alunos com Turmas',
      version: '1.0.0',
      description: 'API RESTful para gerenciamento de alunos e turmas do IFSP Jacareí',
      contact: {
        name: 'Desenvolvedor',
        email: 'dev@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desenvolvimento',
      },
    ],
    tags: [
      {
        name: 'Alunos',
        description: 'Operações relacionadas a alunos'
      },
      {
        name: 'Turmas',
        description: 'Operações relacionadas a turmas'
      }
    ]
  },
  apis: ['./src/routes/*.js'], // Caminho para os arquivos de rotas
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;