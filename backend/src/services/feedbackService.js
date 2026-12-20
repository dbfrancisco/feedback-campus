const { pool } = require('../config/database');

const MAX_UNSIGNED_BIGINT = 18446744073709551615n;
const ALLOWED_CREATE_FIELDS = new Set(['titulo', 'descricao', 'anonimo', 'categorias']);
const ALLOWED_UPDATE_FIELDS = new Set(['titulo', 'descricao', 'anonimo', 'categorias']);
const ALLOWED_STATUS_FIELDS = new Set(['status', 'observacao']);
const FEEDBACK_STATUSES = new Set(['recebido', 'em_analise', 'respondido', 'concluido']);
const STATUS_TRANSITIONS = new Map([
  ['recebido', 'em_analise'],
  ['em_analise', 'respondido'],
  ['respondido', 'concluido'],
  ['concluido', 'em_analise'],
]);

class FeedbackError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeId(value, label) {
  let text;
  if (typeof value === 'string') {
    text = value;
  } else if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    text = String(value);
  } else {
    throw new FeedbackError(400, `Informe um ${label} válido.`);
  }

  if (!/^\d{1,20}$/.test(text)) {
    throw new FeedbackError(400, `Informe um ${label} válido.`);
  }

  const id = BigInt(text);
  if (id === 0n || id > MAX_UNSIGNED_BIGINT) {
    throw new FeedbackError(400, `Informe um ${label} válido.`);
  }

  return id.toString();
}

function validateTitle(value) {
  if (typeof value !== 'string') {
    throw new FeedbackError(400, 'O título é obrigatório.');
  }

  const title = value.trim();
  if (title.length === 0 || Array.from(title).length > 160) {
    throw new FeedbackError(400, 'O título deve ter entre 1 e 160 caracteres.');
  }

  return title;
}

function validateDescription(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new FeedbackError(400, 'A descrição é obrigatória e não pode estar vazia.');
  }

  if (Array.from(value).length > 5000) {
    throw new FeedbackError(400, 'A descrição deve ter no máximo 5000 caracteres.');
  }

  return value;
}

function normalizeCategoryIds(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new FeedbackError(400, 'Informe ao menos uma categoria.');
  }

  const categoryIds = value.map((categoryId) => normalizeId(categoryId, 'ID de categoria'));
  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new FeedbackError(400, 'A lista de categorias não pode conter IDs repetidos.');
  }

  categoryIds.sort((left, right) => {
    const leftId = BigInt(left);
    const rightId = BigInt(right);
    return leftId < rightId ? -1 : leftId > rightId ? 1 : 0;
  });

  return categoryIds;
}

function validateCreatePayload(payload) {
  if (!isObject(payload)) {
    throw new FeedbackError(400, 'Envie os dados do feedback em formato JSON.');
  }

  const unexpectedFields = Object.keys(payload).filter((key) => !ALLOWED_CREATE_FIELDS.has(key));
  if (unexpectedFields.length > 0) {
    throw new FeedbackError(400, 'O corpo contém campos não permitidos.');
  }

  const titulo = validateTitle(payload.titulo);
  const descricao = validateDescription(payload.descricao);

  if (typeof payload.anonimo !== 'boolean') {
    throw new FeedbackError(400, 'Informe anonimo como um valor booleano.');
  }

  const categoryIds = normalizeCategoryIds(payload.categorias);

  return {
    titulo,
    descricao: payload.descricao,
    anonimo: payload.anonimo,
    categoryIds,
  };
}

function validateUpdatePayload(payload) {
  if (!isObject(payload)) {
    throw new FeedbackError(400, 'Envie os dados do feedback em formato JSON.');
  }

  const unexpectedFields = Object.keys(payload).filter((key) => !ALLOWED_UPDATE_FIELDS.has(key));
  if (unexpectedFields.length > 0) {
    throw new FeedbackError(400, 'O corpo contém campos não permitidos.');
  }

  const hasTitle = Object.prototype.hasOwnProperty.call(payload, 'titulo');
  const hasDescription = Object.prototype.hasOwnProperty.call(payload, 'descricao');
  const hasAnonymous = Object.prototype.hasOwnProperty.call(payload, 'anonimo');
  const hasCategories = Object.prototype.hasOwnProperty.call(payload, 'categorias');
  if (!hasTitle && !hasDescription && !hasAnonymous && !hasCategories) {
    throw new FeedbackError(400, 'Informe ao menos um campo para atualizar.');
  }

  const changes = {};
  if (hasTitle) {
    changes.titulo = validateTitle(payload.titulo);
  }
  if (hasDescription) {
    changes.descricao = validateDescription(payload.descricao);
  }
  if (hasAnonymous) {
    if (typeof payload.anonimo !== 'boolean') {
      throw new FeedbackError(400, 'Informe anonimo como um valor booleano.');
    }

    changes.anonimo = payload.anonimo;
  }
  if (hasCategories) {
    changes.categoryIds = normalizeCategoryIds(payload.categorias);
  }

  return changes;
}

function validateStatusPayload(payload) {
  if (!isObject(payload)) {
    throw new FeedbackError(400, 'Envie os dados da alteração em formato JSON.');
  }

  const unexpectedFields = Object.keys(payload).filter((key) => !ALLOWED_STATUS_FIELDS.has(key));
  if (unexpectedFields.length > 0) {
    throw new FeedbackError(400, 'O corpo contém campos não permitidos.');
  }

  if (typeof payload.status !== 'string' || !FEEDBACK_STATUSES.has(payload.status)) {
    throw new FeedbackError(400, 'Informe um status válido.');
  }

  let observacao = null;
  if (Object.prototype.hasOwnProperty.call(payload, 'observacao')) {
    if (typeof payload.observacao !== 'string' || Array.from(payload.observacao).length > 255) {
      throw new FeedbackError(400, 'A observação deve ser um texto com até 255 caracteres.');
    }

    observacao = payload.observacao;
  }

  return { status: payload.status, observacao };
}

function normalizeUserId(user) {
  if (!user || user.perfil !== 'aluno') {
    throw new FeedbackError(403, 'Somente alunos podem criar feedbacks.');
  }

  return normalizeId(user.id, 'ID do usuário autenticado');
}

function mapFeedbackRows(rows, profile) {
  const feedbacksById = new Map();

  for (const row of rows) {
    let feedback = feedbacksById.get(row.id);
    if (!feedback) {
      feedback = {
        id: String(row.id),
        titulo: row.titulo,
        descricao: row.descricao,
        anonimo: Boolean(row.anonimo),
        status: row.status,
        criado_em: row.criado_em,
        categorias: [],
      };

      if (profile === 'administrador') {
        if (feedback.anonimo) {
          // Anonymity hides author metadata, not identifying details included in the feedback text.
          feedback.autor = { nome: 'Aluno anônimo' };
        } else {
          feedback.autor = {
            id: String(row.autor_id),
            nome: row.autor_nome,
            email: row.autor_email,
          };
        }
      }

      feedbacksById.set(feedback.id, feedback);
    }

    if (row.categoria_id !== null) {
      feedback.categorias.push({
        id: String(row.categoria_id),
        nome: row.categoria_nome,
      });
    }
  }

  return Array.from(feedbacksById.values());
}

async function fetchFeedbacks(executor, { user, feedbackId, archived }) {
  if (!user || !['aluno', 'administrador'].includes(user.perfil)) {
    throw new FeedbackError(403, 'Perfil sem permissão para consultar feedbacks.');
  }

  const conditions = [];
  const values = [];
  if (user.perfil === 'aluno') {
    conditions.push('f.usuario_id = ?', 'f.arquivado_em IS NULL');
    values.push(normalizeId(user.id, 'ID do usuário autenticado'));
  } else if (archived !== null) {
    conditions.push(archived ? 'f.arquivado_em IS NOT NULL' : 'f.arquivado_em IS NULL');
  }

  if (feedbackId !== undefined) {
    conditions.push('f.id = ?');
    values.push(feedbackId);
  }

  const authorProjection =
    user.perfil === 'administrador'
      ? `, CASE WHEN f.anonimo = TRUE THEN NULL ELSE CAST(u.id AS CHAR) END AS autor_id
         , CASE WHEN f.anonimo = TRUE THEN 'Aluno anônimo' ELSE u.nome END AS autor_nome
         , CASE WHEN f.anonimo = TRUE THEN NULL ELSE u.email END AS autor_email`
      : '';
  const authorJoin = user.perfil === 'administrador' ? 'INNER JOIN usuarios AS u ON u.id = f.usuario_id' : '';

  const [rows] = await executor.execute(
    `SELECT CAST(f.id AS CHAR) AS id,
            f.titulo,
            f.descricao,
            f.anonimo,
            f.status,
            f.criado_em
            ${authorProjection},
            CAST(c.id AS CHAR) AS categoria_id,
            c.nome AS categoria_nome
     FROM feedbacks AS f
     ${authorJoin}
     LEFT JOIN feedback_categorias AS fc ON fc.feedback_id = f.id
     LEFT JOIN categorias AS c ON c.id = fc.categoria_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY f.criado_em DESC, f.id DESC, c.id ASC`,
    values,
  );

  return mapFeedbackRows(rows, user.perfil);
}

async function createFeedback(payload, authenticatedUser) {
  const userId = normalizeUserId(authenticatedUser);
  const { titulo, descricao, anonimo, categoryIds } = validateCreatePayload(payload);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const placeholders = categoryIds.map(() => '?').join(', ');
    const [categories] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id, ativa
       FROM categorias
       WHERE id IN (${placeholders})
       ORDER BY categorias.id
       FOR UPDATE`,
      categoryIds,
    );
    const activeCategoryIds = new Set(
      categories.filter((category) => Boolean(category.ativa)).map((category) => category.id),
    );
    if (activeCategoryIds.size !== categoryIds.length || categories.length !== categoryIds.length) {
      throw new FeedbackError(400, 'Uma ou mais categorias não existem ou estão inativas.');
    }

    await connection.execute(
      `INSERT INTO feedbacks (usuario_id, titulo, descricao, anonimo, status, arquivado_em)
       VALUES (?, ?, ?, ?, 'recebido', NULL)`,
      [userId, titulo, descricao, anonimo],
    );
    const [feedbackRows] = await connection.query(
      'SELECT CAST(LAST_INSERT_ID() AS CHAR) AS id',
    );
    const feedbackId = feedbackRows[0].id;

    for (const categoryId of categoryIds) {
      await connection.execute(
        'INSERT INTO feedback_categorias (feedback_id, categoria_id) VALUES (?, ?)',
        [feedbackId, categoryId],
      );
    }

    await connection.execute(
      `INSERT INTO historico_status
         (feedback_id, usuario_id, status_anterior, status_novo)
       VALUES (?, NULL, NULL, 'recebido')`,
      [feedbackId],
    );

    const [createdFeedback] = await fetchFeedbacks(connection, {
      user: authenticatedUser,
      feedbackId,
      archived: false,
    });
    if (!createdFeedback) {
      throw new Error('O feedback criado não pôde ser recuperado na transação.');
    }

    await connection.commit();
    return createdFeedback;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a criação do feedback.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function updateFeedback(rawId, payload, authenticatedUser) {
  if (!authenticatedUser || authenticatedUser.perfil !== 'aluno') {
    throw new FeedbackError(403, 'Somente o aluno proprietário pode editar o feedback.');
  }

  const feedbackId = normalizeId(rawId, 'ID de feedback');
  const userId = normalizeId(authenticatedUser.id, 'ID do usuário autenticado');
  const changes = validateUpdatePayload(payload);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let activeCategoryIds;
    if (changes.categoryIds) {
      // Match the category deactivation lock order before locking the feedback row.
      const [lockedCategories] = await connection.query(
        'SELECT CAST(id AS CHAR) AS id, ativa FROM categorias ORDER BY categorias.id FOR UPDATE',
      );
      activeCategoryIds = new Set(
        lockedCategories.filter((category) => Boolean(category.ativa)).map((category) => category.id),
      );
    }

    const [feedbackRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id,
              CAST(usuario_id AS CHAR) AS usuario_id,
              status,
              arquivado_em
       FROM feedbacks
       WHERE id = ?
       FOR UPDATE`,
      [feedbackId],
    );
    const feedback = feedbackRows[0];
    if (!feedback || feedback.usuario_id !== userId) {
      throw new FeedbackError(404, 'Feedback não encontrado.');
    }
    if (feedback.arquivado_em !== null) {
      throw new FeedbackError(409, 'Feedback arquivado não pode ser editado.');
    }
    if (feedback.status !== 'recebido') {
      throw new FeedbackError(409, 'Somente feedbacks com status recebido podem ser editados.');
    }
    if (
      changes.categoryIds &&
      changes.categoryIds.some((categoryId) => !activeCategoryIds.has(categoryId))
    ) {
      throw new FeedbackError(400, 'Uma ou mais categorias não existem ou estão inativas.');
    }

    const assignments = [];
    const values = [];
    for (const field of ['titulo', 'descricao', 'anonimo']) {
      if (Object.prototype.hasOwnProperty.call(changes, field)) {
        assignments.push(`${field} = ?`);
        values.push(changes[field]);
      }
    }

    if (assignments.length > 0) {
      await connection.execute(
        `UPDATE feedbacks SET ${assignments.join(', ')} WHERE id = ?`,
        [...values, feedbackId],
      );
    }

    if (changes.categoryIds) {
      await connection.execute(
        'DELETE FROM feedback_categorias WHERE feedback_id = ?',
        [feedbackId],
      );
      for (const categoryId of changes.categoryIds) {
        await connection.execute(
          'INSERT INTO feedback_categorias (feedback_id, categoria_id) VALUES (?, ?)',
          [feedbackId, categoryId],
        );
      }
    }

    const [updatedFeedback] = await fetchFeedbacks(connection, {
      user: authenticatedUser,
      feedbackId,
      archived: false,
    });
    if (!updatedFeedback) {
      throw new Error('O feedback atualizado não pôde ser recuperado na transação.');
    }

    await connection.commit();
    return updatedFeedback;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a atualização do feedback.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function archiveFeedback(rawId, authenticatedUser) {
  if (!authenticatedUser || !['aluno', 'administrador'].includes(authenticatedUser.perfil)) {
    throw new FeedbackError(403, 'Perfil sem permissão para arquivar feedbacks.');
  }

  const feedbackId = normalizeId(rawId, 'ID de feedback');
  const userId =
    authenticatedUser.perfil === 'aluno'
      ? normalizeId(authenticatedUser.id, 'ID do usuário autenticado')
      : null;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [feedbackRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id,
              CAST(usuario_id AS CHAR) AS usuario_id,
              status,
              arquivado_em
       FROM feedbacks
       WHERE id = ?
       FOR UPDATE`,
      [feedbackId],
    );
    const feedback = feedbackRows[0];
    if (!feedback || (userId !== null && feedback.usuario_id !== userId)) {
      throw new FeedbackError(404, 'Feedback não encontrado.');
    }
    if (feedback.arquivado_em !== null) {
      throw new FeedbackError(409, 'Feedback já está arquivado.');
    }
    if (userId !== null && feedback.status !== 'recebido') {
      throw new FeedbackError(409, 'Somente feedbacks com status recebido podem ser arquivados por alunos.');
    }

    await connection.execute(
      'UPDATE feedbacks SET arquivado_em = CURRENT_TIMESTAMP WHERE id = ? AND arquivado_em IS NULL',
      [feedbackId],
    );
    const [archivedRows] = await connection.execute(
      'SELECT CAST(id AS CHAR) AS id, arquivado_em FROM feedbacks WHERE id = ? LIMIT 1',
      [feedbackId],
    );
    if (archivedRows.length === 0 || archivedRows[0].arquivado_em === null) {
      throw new Error('O feedback arquivado não pôde ser confirmado.');
    }

    await connection.commit();
    return {
      id: String(archivedRows[0].id),
      arquivado_em: archivedRows[0].arquivado_em,
    };
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter o arquivamento do feedback.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function updateFeedbackStatus(rawId, payload, authenticatedUser) {
  if (!authenticatedUser || authenticatedUser.perfil !== 'administrador') {
    throw new FeedbackError(403, 'Somente administradores podem alterar o status.');
  }

  const feedbackId = normalizeId(rawId, 'ID de feedback');
  const administratorId = normalizeId(authenticatedUser.id, 'ID do administrador autenticado');
  const { status, observacao } = validateStatusPayload(payload);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [feedbackRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id, status, arquivado_em
       FROM feedbacks
       WHERE id = ?
       FOR UPDATE`,
      [feedbackId],
    );
    const feedback = feedbackRows[0];
    if (!feedback) {
      throw new FeedbackError(404, 'Feedback não encontrado.');
    }
    if (feedback.arquivado_em !== null) {
      throw new FeedbackError(409, 'Não é possível alterar o status de um feedback arquivado.');
    }

    if (STATUS_TRANSITIONS.get(feedback.status) !== status) {
      throw new FeedbackError(409, 'Transição de status não permitida.');
    }

    const [updateResult] = await connection.execute(
      `UPDATE feedbacks
       SET status = ?, atualizado_em = CURRENT_TIMESTAMP
       WHERE id = ? AND arquivado_em IS NULL`,
      [status, feedbackId],
    );
    if (updateResult.affectedRows !== 1) {
      throw new FeedbackError(409, 'O feedback não está mais disponível para alteração.');
    }

    const [historyResult] = await connection.execute(
      `INSERT INTO historico_status
         (feedback_id, usuario_id, status_anterior, status_novo, observacao)
       VALUES (?, ?, ?, ?, ?)`,
      [feedbackId, administratorId, feedback.status, status, observacao],
    );

    const [updatedRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id, status, atualizado_em
       FROM feedbacks
       WHERE id = ?
       LIMIT 1`,
      [feedbackId],
    );
    const [historyRows] = await connection.execute(
      `SELECT status_anterior, status_novo, observacao, criado_em
       FROM historico_status
       WHERE id = ? AND feedback_id = ?
       LIMIT 1`,
      [historyResult.insertId, feedbackId],
    );
    if (updatedRows.length !== 1 || historyRows.length !== 1) {
      throw new Error('A alteração de status e seu histórico não puderam ser confirmados.');
    }

    await connection.commit();
    return {
      feedback: {
        id: String(updatedRows[0].id),
        status: updatedRows[0].status,
        atualizado_em: updatedRows[0].atualizado_em,
      },
      historico_status: {
        status_anterior: historyRows[0].status_anterior,
        status_novo: historyRows[0].status_novo,
        observacao: historyRows[0].observacao,
        criado_em: historyRows[0].criado_em,
      },
    };
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter a alteração de status.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

function parseArchivedFilter(value) {
  if (value === undefined) {
    return false;
  }

  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  throw new FeedbackError(400, 'O parâmetro arquivados deve ser true ou false.');
}

async function listFeedbacks(user, archivedParameter) {
  if (user && user.perfil === 'aluno' && archivedParameter !== undefined) {
    throw new FeedbackError(400, 'Alunos não podem utilizar o parâmetro arquivados.');
  }

  const archived = parseArchivedFilter(archivedParameter);
  return fetchFeedbacks(pool, {
    user,
    archived: user && user.perfil === 'administrador' ? archived : false,
  });
}

async function findFeedbackById(user, rawId) {
  const feedbackId = normalizeId(rawId, 'ID de feedback');
  const [feedback] = await fetchFeedbacks(pool, {
    user,
    feedbackId,
    archived: null,
  });

  return feedback || null;
}

async function listFeedbackStatusHistory(rawId, authenticatedUser) {
  if (!authenticatedUser || !['aluno', 'administrador'].includes(authenticatedUser.perfil)) {
    throw new FeedbackError(403, 'Perfil sem permissão para consultar o histórico.');
  }

  const feedbackId = normalizeId(rawId, 'ID de feedback');
  const feedbackConditions = ['f.id = ?'];
  const feedbackValues = [feedbackId];

  if (authenticatedUser.perfil === 'aluno') {
    feedbackConditions.push('f.usuario_id = ?');
    feedbackValues.push(normalizeId(authenticatedUser.id, 'ID do usuário autenticado'));
  }

  const [feedbackRows] = await pool.execute(
    `SELECT CAST(f.id AS CHAR) AS id
     FROM feedbacks AS f
     WHERE ${feedbackConditions.join(' AND ')}
     LIMIT 1`,
    feedbackValues,
  );
  if (feedbackRows.length === 0) {
    return null;
  }

  const [historyRows] = await pool.execute(
    `SELECT CAST(hs.id AS CHAR) AS id,
            hs.status_anterior,
            hs.status_novo,
            hs.observacao,
            hs.criado_em,
            CASE
              WHEN hs.usuario_id IS NULL THEN 'Sistema'
              WHEN u.perfil = 'administrador' THEN 'Administração'
              ELSE 'Aluno'
            END AS responsavel
     FROM historico_status AS hs
     LEFT JOIN usuarios AS u ON u.id = hs.usuario_id
     WHERE hs.feedback_id = ?
     ORDER BY hs.criado_em ASC, hs.id ASC`,
    [feedbackId],
  );

  return historyRows.map((row) => ({
    id: String(row.id),
    status_anterior: row.status_anterior,
    status_novo: row.status_novo,
    observacao: row.observacao,
    criado_em: row.criado_em,
    responsavel: row.responsavel,
  }));
}

module.exports = {
  FeedbackError,
  archiveFeedback,
  createFeedback,
  findFeedbackById,
  listFeedbackStatusHistory,
  listFeedbacks,
  updateFeedbackStatus,
  updateFeedback,
};
