require('dotenv').config();

const port = process.env.PORT || 3000;

async function startServer() {
  let database;

  try {
    database = require('./config/database');
    await database.testConnection();
  } catch (error) {
    if (error && error.code === 'DB_CONFIG_ERROR') {
      console.error(`Configuração do banco inválida: ${error.message}`);
    } else {
      console.error(
        'Não foi possível conectar ao MariaDB. Verifique a disponibilidade do banco e as variáveis DB_* em backend/.env.',
      );
    }

    if (database) {
      try {
        await database.pool.end();
      } catch {
        console.error('Também não foi possível encerrar o pool do banco.');
      }
    }

    process.exitCode = 1;
    return;
  }

  const app = require('./app');
  console.log('Conexão com MariaDB confirmada.');
  app.listen(port, () => {
    console.log(`Feedback Campus API listening on port ${port}`);
  });
}

startServer();
