const mysql = require('mysql2/promise');

function configurationError(message) {
  const error = new Error(message);
  error.code = 'DB_CONFIG_ERROR';
  return error;
}

function requiredEnvironmentVariable(name) {
  const value = process.env[name];

  if (typeof value !== 'string' || value.trim() === '') {
    throw configurationError(`Variável de ambiente obrigatória ausente: ${name}.`);
  }

  return value;
}

const dbPortValue = requiredEnvironmentVariable('DB_PORT').trim();
if (!/^\d+$/.test(dbPortValue)) {
  throw configurationError('DB_PORT deve ser um número inteiro entre 1 e 65535.');
}

const dbPort = Number(dbPortValue);
if (!Number.isSafeInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
  throw configurationError('DB_PORT deve ser um número inteiro entre 1 e 65535.');
}

const pool = mysql.createPool({
  host: requiredEnvironmentVariable('DB_HOST').trim(),
  port: dbPort,
  user: requiredEnvironmentVariable('DB_USER').trim(),
  password: requiredEnvironmentVariable('DB_PASSWORD'),
  database: requiredEnvironmentVariable('DB_NAME').trim(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testConnection() {
  const connection = await pool.getConnection();
  connection.release();
}

module.exports = {
  pool,
  testConnection,
};
