const path = require('node:path');
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const BCRYPT_COST = 12;
const categories = [
  {
    name: 'Estrutura física',
    description: 'Salas, laboratórios, mobiliário e instalações do campus.',
  },
  {
    name: 'Ensino e práticas pedagógicas',
    description: 'Experiências de ensino, metodologias e práticas pedagógicas.',
  },
  {
    name: 'Atendimento e serviços',
    description: 'Atendimento administrativo e serviços oferecidos no campus.',
  },
  {
    name: 'Limpeza e conservação',
    description: 'Limpeza, manutenção e conservação dos espaços.',
  },
  {
    name: 'Organização do campus',
    description: 'Organização, sinalização, circulação e funcionamento do campus.',
  },
  {
    name: 'Sugestões gerais',
    description: 'Ideias e propostas de melhoria para a instituição.',
  },
];

class SeedError extends Error {}

function requiredEnvironmentValue(name) {
  const value = process.env[name];

  if (typeof value !== 'string' || value.trim() === '') {
    throw new SeedError(`A variável obrigatória ${name} não está preenchida.`);
  }

  return value;
}

function loadConfiguration() {
  const dbPort = Number(requiredEnvironmentValue('DB_PORT'));
  if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new SeedError('DB_PORT deve ser um número inteiro entre 1 e 65535.');
  }

  const adminName = requiredEnvironmentValue('ADMIN_NAME').trim();
  const adminEmail = requiredEnvironmentValue('ADMIN_EMAIL').trim().toLowerCase();
  const dbHost = requiredEnvironmentValue('DB_HOST').trim();
  const dbUser = requiredEnvironmentValue('DB_USER').trim();
  const dbName = requiredEnvironmentValue('DB_NAME').trim();
  const adminPassword = requiredEnvironmentValue('ADMIN_PASSWORD');

  const trimmedValues = {
    ADMIN_NAME: adminName,
    ADMIN_EMAIL: adminEmail,
    DB_HOST: dbHost,
    DB_USER: dbUser,
    DB_NAME: dbName,
  };
  for (const [name, value] of Object.entries(trimmedValues)) {
    if (value.length === 0) {
      throw new SeedError(`A variável obrigatória ${name} não pode ficar vazia após trim.`);
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new SeedError('ADMIN_EMAIL não possui um formato válido.');
  }
  if (Array.from(adminName).length > 120) {
    throw new SeedError('ADMIN_NAME excede o limite de 120 caracteres.');
  }
  if (Array.from(adminEmail).length > 254) {
    throw new SeedError('ADMIN_EMAIL excede o limite de 254 caracteres.');
  }
  if (Array.from(adminPassword).length < 12) {
    throw new SeedError('ADMIN_PASSWORD deve possuir pelo menos 12 caracteres.');
  }
  if (Buffer.byteLength(adminPassword, 'utf8') > 72) {
    throw new SeedError('ADMIN_PASSWORD não pode exceder 72 bytes em UTF-8 para uso com bcrypt.');
  }

  return {
    database: dbName,
    host: dbHost,
    password: requiredEnvironmentValue('DB_PASSWORD'),
    port: dbPort,
    user: dbUser,
    adminEmail,
    adminName,
    adminPassword,
  };
}

async function ensureAdministrator(connection, configuration) {
  const [existingUsers] = await connection.execute(
    'SELECT id, perfil FROM usuarios WHERE email = ? LIMIT 1 FOR UPDATE',
    [configuration.adminEmail],
  );

  if (existingUsers.length > 0) {
    if (existingUsers[0].perfil !== 'administrador') {
      throw new SeedError(
        'ADMIN_EMAIL já pertence a uma conta de aluno. O seed foi cancelado; a conta não foi promovida.',
      );
    }

    console.info('Administrador inicial já existe; conta, senha e situação foram preservadas.');
    return;
  }

  const passwordHash = await bcrypt.hash(configuration.adminPassword, BCRYPT_COST);
  await connection.execute(
    `INSERT INTO usuarios (nome, email, senha_hash, perfil, ativo)
     VALUES (?, ?, ?, 'administrador', TRUE)`,
    [configuration.adminName, configuration.adminEmail, passwordHash],
  );

  console.info('Administrador inicial criado.');
}

async function ensureCategories(connection) {
  const insertCategory = `
    INSERT INTO categorias (nome, descricao, ativa)
    VALUES (?, ?, TRUE)
    ON DUPLICATE KEY UPDATE id = id
  `;

  for (const category of categories) {
    await connection.execute(insertCategory, [category.name, category.description]);
  }

  console.info('Categorias iniciais verificadas; categorias existentes foram preservadas.');
}

async function runSeed() {
  const configuration = loadConfiguration();
  const connection = await mysql.createConnection({
    host: configuration.host,
    port: configuration.port,
    user: configuration.user,
    password: configuration.password,
    database: configuration.database,
  });
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    await ensureAdministrator(connection, configuration);
    await ensureCategories(connection);

    await connection.commit();
    transactionStarted = false;
    console.info('Seed concluído com sucesso.');
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
        transactionStarted = false;
      } catch (rollbackError) {
        console.error(
          'Falha ao reverter a transação do seed.',
          rollbackError.code || 'erro desconhecido',
        );
      }
    }

    throw error;
  } finally {
    await connection.end();
  }
}

runSeed().catch((error) => {
  if (error instanceof SeedError) {
    console.error(`Seed não concluído: ${error.message}`);
  } else if (error && typeof error.code === 'string') {
    console.error(`Seed não concluído por erro de banco: ${error.code}.`);
  } else {
    console.error('Seed não concluído por erro inesperado.');
  }

  process.exitCode = 1;
});
