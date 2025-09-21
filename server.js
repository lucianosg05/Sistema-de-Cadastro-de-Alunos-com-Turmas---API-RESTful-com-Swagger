const app = require('./app');
const swaggerDocs = require('./swagger');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`http://localhost:${PORT}/api-docs`);
  console.log(`API Base: http://localhost:${PORT}`);
});