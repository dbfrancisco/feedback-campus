const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { getJwtConfiguration } = require('../config/jwt');

const BCRYPT_COST = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_UNSIGNED_BIGINT = 18446744073709551615n;
const ADMIN_USER_CREATE_FIELDS = new Set(['nome', 'email', 'senha']);
const ADMIN_USER_UPDATE_FIELDS = new Set(['nome', 'email', 'ativo']);
const SAFE_USER_COLUMNS =
  'CAST(id AS CHAR) AS id, nome, email, perfil, ativo, criado_em, atualizado_em';

class AuthError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeUserId(value) {
  let text;
  if (typeof value === 'string') {
    text = value;
  } else if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    text = String(value);
  } else {
    throw new AuthError(400, 'Informe um ID de usuário válido.');
  }

  if (!/^\d{1,20}$/.test(text)) {
    throw new AuthError(400, 'Informe um ID de usuário válido.');
  }

  const id = BigInt(text);
  if (id === 0n || id > MAX_UNSIGNED_BIGINT) {
    throw new AuthError(400, 'Informe um ID de usuário válido.');
  }

  return id.toString();
}

function validateName(value) {
  const nome = typeof value === 'string' ? value.trim() : '';
  if (nome.length === 0 || Array.from(nome).length > 120) {
    throw new AuthError(400, 'O nome é obrigatório e deve ter até 120 caracteres.');
  }

  return nome;
}

function requireAdministrator(user) {
  if (!user || user.perfil !== 'administrador') {
    throw new AuthError(403, 'Somente administradores podem gerenciar usuários.');
  }

  return normalizeUserId(user.id);
}

function rejectUnexpectedFields(payload, allowedFields, message) {
  const unexpectedFields = Object.keys(payload).filter((key) => !allowedFields.has(key));
  if (unexpectedFields.length > 0) {
    throw new AuthError(400, message);
  }
}

function normalizeEmail(value) {
  if (typeof value !== 'string') {
    throw new AuthError(400, 'Informe um e-mail válido.');
  }

  const email = value.trim().toLowerCase();
  if (Array.from(email).length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new AuthError(400, 'Informe um e-mail válido.');
  }

  return email;
}

function validatePassword(password, minimumLength) {
  if (typeof password !== 'string') {
    throw new AuthError(400, 'Informe uma senha válida.');
  }

  if (Array.from(password).length < minimumLength) {
    throw new AuthError(400, `A senha deve possuir pelo menos ${minimumLength} caracteres.`);
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new AuthError(400, 'A senha não pode exceder 72 bytes em UTF-8.');
  }

  return password;
}

function toSafeUser(row) {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    perfil: row.perfil,
    ativo: Boolean(row.ativo),
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  };
}

async function register(payload) {
  if (!isObject(payload)) {
    throw new AuthError(400, 'Envie os dados de cadastro em formato JSON.');
  }

  const nome = validateName(payload.nome);
  const email = normalizeEmail(payload.email);
  const senha = validatePassword(payload.senha, 8);
  const senhaHash = await bcrypt.hash(senha, BCRYPT_COST);

  let result;
  try {
    [result] = await pool.execute(
      `INSERT INTO usuarios (nome, email, senha_hash, perfil, ativo)
       VALUES (?, ?, ?, 'aluno', TRUE)`,
      [nome, email, senhaHash],
    );
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      throw new AuthError(409, 'Já existe uma conta com este e-mail.');
    }

    throw error;
  }

  return {
    id: result.insertId,
    nome,
    email,
    perfil: 'aluno',
    ativo: true,
  };
}

async function listUsers(authenticatedUser) {
  requireAdministrator(authenticatedUser);

  const [rows] = await pool.execute(
    `SELECT ${SAFE_USER_COLUMNS}
     FROM usuarios
     ORDER BY id ASC`,
  );

  return rows.map(toSafeUser);
}

async function findUserById(rawId, authenticatedUser) {
  requireAdministrator(authenticatedUser);
  const userId = normalizeUserId(rawId);
  const [rows] = await pool.execute(
    `SELECT ${SAFE_USER_COLUMNS}
     FROM usuarios
     WHERE id = ?
     LIMIT 1`,
    [userId],
  );

  return rows.length === 0 ? null : toSafeUser(rows[0]);
}

async function createManagedUser(payload, authenticatedUser) {
  requireAdministrator(authenticatedUser);
  if (!isObject(payload)) {
    throw new AuthError(400, 'Envie os dados de cadastro em formato JSON.');
  }
  rejectUnexpectedFields(
    payload,
    ADMIN_USER_CREATE_FIELDS,
    'O corpo contém campos não permitidos.',
  );

  const nome = validateName(payload.nome);
  const email = normalizeEmail(payload.email);
  const senha = validatePassword(payload.senha, 8);
  const senhaHash = await bcrypt.hash(senha, BCRYPT_COST);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    try {
      await connection.execute(
        `INSERT INTO usuarios (nome, email, senha_hash, perfil, ativo)
         VALUES (?, ?, ?, 'aluno', TRUE)`,
        [nome, email, senhaHash],
      );
    } catch (error) {
      if (error && error.code === 'ER_DUP_ENTRY') {
        throw new AuthError(409, 'Já existe uma conta com este e-mail.');
      }

      throw error;
    }

    const [rows] = await connection.execute(
      `SELECT ${SAFE_USER_COLUMNS}
       FROM usuarios
       WHERE email = ?
       LIMIT 1`,
      [email],
    );
    if (rows.length !== 1) {
      throw new Error('O usuário cadastrado não pôde ser recuperado.');
    }

    await connection.commit();
    return toSafeUser(rows[0]);
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter o cadastro do usuário.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function updateManagedUser(rawId, payload, authenticatedUser) {
  const administratorId = requireAdministrator(authenticatedUser);
  const userId = normalizeUserId(rawId);
  if (!isObject(payload)) {
    throw new AuthError(400, 'Envie os dados do usuário em formato JSON.');
  }
  rejectUnexpectedFields(
    payload,
    ADMIN_USER_UPDATE_FIELDS,
    'O corpo contém campos não permitidos.',
  );

  const hasName = Object.prototype.hasOwnProperty.call(payload, 'nome');
  const hasEmail = Object.prototype.hasOwnProperty.call(payload, 'email');
  const hasActive = Object.prototype.hasOwnProperty.call(payload, 'ativo');
  if (!hasName && !hasEmail && !hasActive) {
    throw new AuthError(400, 'Informe ao menos um campo para atualizar.');
  }

  const changes = {};
  if (hasName) {
    changes.nome = validateName(payload.nome);
  }
  if (hasEmail) {
    changes.email = normalizeEmail(payload.email);
  }
  if (hasActive) {
    if (typeof payload.ativo !== 'boolean') {
      throw new AuthError(400, 'Informe ativo como um valor booleano.');
    }
    changes.ativo = payload.ativo;
  }

  const isDeactivation = changes.ativo === false;
  if (isDeactivation && userId === administratorId) {
    throw new AuthError(409, 'O administrador não pode desativar a própria conta.');
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let activeAdministrators = [];
    if (isDeactivation) {
      const [administratorRows] = await connection.execute(
        `SELECT CAST(id AS CHAR) AS id, ativo
         FROM usuarios
         WHERE perfil = 'administrador'
         ORDER BY id
         FOR UPDATE`,
      );
      activeAdministrators = administratorRows.filter((row) => Boolean(row.ativo));
    }

    const [existingRows] = await connection.execute(
      `SELECT ${SAFE_USER_COLUMNS}
       FROM usuarios
       WHERE id = ?
       FOR UPDATE`,
      [userId],
    );
    const existingUser = existingRows[0];
    if (!existingUser) {
      throw new AuthError(404, 'Usuário não encontrado.');
    }

    if (
      isDeactivation &&
      existingUser.perfil === 'administrador' &&
      Boolean(existingUser.ativo) &&
      activeAdministrators.length <= 1
    ) {
      throw new AuthError(409, 'Não é possível desativar a última conta administrativa ativa.');
    }

    const assignments = [];
    const values = [];
    for (const field of ['nome', 'email', 'ativo']) {
      if (Object.prototype.hasOwnProperty.call(changes, field)) {
        assignments.push(`${field} = ?`);
        values.push(changes[field]);
      }
    }

    try {
      await connection.execute(
        `UPDATE usuarios
         SET ${assignments.join(', ')}
         WHERE id = ?`,
        [...values, userId],
      );
    } catch (error) {
      if (error && error.code === 'ER_DUP_ENTRY') {
        throw new AuthError(409, 'Já existe uma conta com este e-mail.');
      }

      throw error;
    }

    const [updatedRows] = await connection.execute(
      `SELECT ${SAFE_USER_COLUMNS}
       FROM usuarios
       WHERE id = ?
       LIMIT 1`,
      [userId],
    );
    if (updatedRows.length !== 1) {
      throw new AuthError(404, 'Usuário não encontrado.');
    }

    await connection.commit();
    return toSafeUser(updatedRows[0]);
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a atualização do usuário.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function deactivateManagedUser(rawId, authenticatedUser) {
  return updateManagedUser(rawId, { ativo: false }, authenticatedUser);
}

async function login(payload) {
  if (!isObject(payload)) {
    throw new AuthError(400, 'Envie o e-mail e a senha em formato JSON.');
  }

  const email = normalizeEmail(payload.email);
  const senha = validatePassword(payload.senha, 1);
  const [rows] = await pool.execute(
    `SELECT id, nome, email, senha_hash, perfil, ativo, criado_em, atualizado_em
     FROM usuarios
     WHERE email = ?
     LIMIT 1`,
    [email],
  );

  const user = rows[0];
  if (!user || !user.ativo || !(await bcrypt.compare(senha, user.senha_hash))) {
    throw new AuthError(401, 'Credenciais inválidas.');
  }

  const { secret, expiresIn } = getJwtConfiguration();
  const token = jwt.sign({ sub: String(user.id) }, secret, { expiresIn });

  return { token, user: toSafeUser(user) };
}

async function findActiveUserById(id) {
  const [rows] = await pool.execute(
    `SELECT id, nome, email, perfil, ativo, criado_em, atualizado_em
     FROM usuarios
     WHERE id = ? AND ativo = TRUE
     LIMIT 1`,
    [id],
  );

  return rows.length === 0 ? null : toSafeUser(rows[0]);
}

module.exports = {
  AuthError,
  createManagedUser,
  deactivateManagedUser,
  findActiveUserById,
  findUserById,
  listUsers,
  login,
  register,
  updateManagedUser,
};
