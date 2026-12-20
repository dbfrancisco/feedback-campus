const { pool } = require('../config/database');

const MAX_UNSIGNED_BIGINT = 18446744073709551615n;

class CategoryError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeId(value) {
  if (typeof value !== 'string' || !/^\d{1,20}$/.test(value)) {
    throw new CategoryError(400, 'Informe um ID de categoria válido.');
  }

  const id = BigInt(value);
  if (id === 0n || id > MAX_UNSIGNED_BIGINT) {
    throw new CategoryError(400, 'Informe um ID de categoria válido.');
  }

  return id.toString();
}

function validateName(value) {
  if (typeof value !== 'string') {
    throw new CategoryError(400, 'O nome da categoria é obrigatório.');
  }

  const name = value.trim();
  if (name.length === 0 || Array.from(name).length > 100) {
    throw new CategoryError(400, 'O nome deve ter entre 1 e 100 caracteres.');
  }

  return name;
}

function validateDescription(value, defaultValue = null) {
  if (value === undefined) {
    return defaultValue;
  }

  if (value === null) {
    return null;
  }

  if (typeof value !== 'string' || Array.from(value).length > 255) {
    throw new CategoryError(400, 'A descrição deve ser texto com até 255 caracteres.');
  }

  return value;
}

function toCategory(row) {
  return {
    id: String(row.id),
    nome: row.nome,
    descricao: row.descricao,
    ativa: Boolean(row.ativa),
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  };
}

async function listActiveCategories() {
  const [rows] = await pool.execute(
    `SELECT CAST(id AS CHAR) AS id, nome, descricao, ativa, criado_em, atualizado_em
     FROM categorias
     WHERE ativa = TRUE
     ORDER BY nome ASC, id ASC`,
  );

  return rows.map(toCategory);
}

async function findActiveCategoryById(rawId) {
  const id = normalizeId(rawId);
  const [rows] = await pool.execute(
    `SELECT CAST(id AS CHAR) AS id, nome, descricao, ativa, criado_em, atualizado_em
     FROM categorias
     WHERE id = ? AND ativa = TRUE
     LIMIT 1`,
    [id],
  );

  return rows.length === 0 ? null : toCategory(rows[0]);
}

async function createCategory(payload) {
  if (!isObject(payload)) {
    throw new CategoryError(400, 'Envie os dados da categoria em formato JSON.');
  }

  const nome = validateName(payload.nome);
  const descricao = validateDescription(payload.descricao);

  let result;
  try {
    [result] = await pool.execute(
      'INSERT INTO categorias (nome, descricao, ativa) VALUES (?, ?, TRUE)',
      [nome, descricao],
    );
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      throw new CategoryError(409, 'Já existe uma categoria com este nome.');
    }

    throw error;
  }

  const [rows] = await pool.execute(
    `SELECT CAST(id AS CHAR) AS id, nome, descricao, ativa, criado_em, atualizado_em
     FROM categorias
     WHERE id = ?
     LIMIT 1`,
    [result.insertId],
  );

  return toCategory(rows[0]);
}

async function updateCategory(rawId, payload) {
  const id = normalizeId(rawId);
  if (!isObject(payload)) {
    throw new CategoryError(400, 'Envie os dados da categoria em formato JSON.');
  }

  const hasName = Object.prototype.hasOwnProperty.call(payload, 'nome');
  const hasDescription = Object.prototype.hasOwnProperty.call(payload, 'descricao');
  if (!hasName && !hasDescription) {
    throw new CategoryError(400, 'Informe o nome ou a descrição para atualizar.');
  }

  const fields = [];
  const values = [];
  if (hasName) {
    fields.push('nome = ?');
    values.push(validateName(payload.nome));
  }
  if (hasDescription) {
    fields.push('descricao = ?');
    values.push(validateDescription(payload.descricao));
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id, nome, descricao, ativa, criado_em, atualizado_em
       FROM categorias
       WHERE id = ?
       FOR UPDATE`,
      [id],
    );
    if (existingRows.length === 0) {
      throw new CategoryError(404, 'Categoria não encontrada.');
    }

    try {
      await connection.execute(
        `UPDATE categorias SET ${fields.join(', ')} WHERE id = ?`,
        [...values, id],
      );
    } catch (error) {
      if (error && error.code === 'ER_DUP_ENTRY') {
        throw new CategoryError(409, 'Já existe uma categoria com este nome.');
      }

      throw error;
    }

    const [rows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id, nome, descricao, ativa, criado_em, atualizado_em
       FROM categorias
       WHERE id = ?
       LIMIT 1`,
      [id],
    );
    if (rows.length === 0) {
      throw new CategoryError(404, 'Categoria não encontrada.');
    }

    await connection.commit();
    return toCategory(rows[0]);
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a atualização da categoria.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function deactivateCategory(rawId) {
  const id = normalizeId(rawId);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Serialize deactivations so concurrent requests cannot remove the last active category.
    const [lockedCategories] = await connection.query(
      'SELECT CAST(id AS CHAR) AS id, ativa FROM categorias ORDER BY categorias.id FOR UPDATE',
    );
    const category = lockedCategories.find((row) => row.id === id);
    if (!category) {
      throw new CategoryError(404, 'Categoria não encontrada.');
    }

    if (!category.ativa) {
      await connection.commit();
      return { id: String(category.id), ativa: false };
    }

    const [feedbacks] = await connection.execute(
      `SELECT CAST(f.id AS CHAR) AS feedback_id
       FROM feedbacks AS f
       INNER JOIN feedback_categorias AS fc ON fc.feedback_id = f.id
       WHERE fc.categoria_id = ? AND f.arquivado_em IS NULL
       ORDER BY f.id
       FOR UPDATE`,
      [id],
    );

    for (const feedback of feedbacks) {
      const [associatedCategories] = await connection.execute(
        `SELECT c.ativa
         FROM feedback_categorias AS fc
         INNER JOIN categorias AS c ON c.id = fc.categoria_id
         WHERE fc.feedback_id = ?
         ORDER BY c.id
         FOR UPDATE`,
        [feedback.feedback_id],
      );
      const activeCategoryCount = associatedCategories.filter((row) => Boolean(row.ativa)).length;

      if (activeCategoryCount <= 1) {
        throw new CategoryError(
          409,
          'Não é possível desativar a única categoria ativa de um feedback não arquivado.',
        );
      }
    }

    await connection.execute(
      'UPDATE categorias SET ativa = FALSE WHERE id = ?',
      [id],
    );
    await connection.commit();

    return { id: String(category.id), ativa: false };
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a desativação da categoria.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  CategoryError,
  createCategory,
  deactivateCategory,
  findActiveCategoryById,
  listActiveCategories,
  updateCategory,
};
