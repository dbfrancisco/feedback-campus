const { pool } = require('../config/database');

const MAX_UNSIGNED_BIGINT = 18446744073709551615n;
const ALLOWED_MESSAGE_FIELDS = new Set(['conteudo']);

class MessageError extends Error {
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
    throw new MessageError(400, `Informe um ${label} válido.`);
  }

  if (!/^\d{1,20}$/.test(text)) {
    throw new MessageError(400, `Informe um ${label} válido.`);
  }

  const id = BigInt(text);
  if (id === 0n || id > MAX_UNSIGNED_BIGINT) {
    throw new MessageError(400, `Informe um ${label} válido.`);
  }

  return id.toString();
}

function normalizeUser(user) {
  if (!user || !['aluno', 'administrador'].includes(user.perfil)) {
    throw new MessageError(403, 'Perfil sem permissão para acessar mensagens.');
  }

  return {
    id: normalizeId(user.id, 'ID do usuário autenticado'),
    perfil: user.perfil,
  };
}

function validateMessagePayload(payload) {
  if (!isObject(payload)) {
    throw new MessageError(400, 'Envie os dados da mensagem em formato JSON.');
  }

  const unexpectedFields = Object.keys(payload).filter((key) => !ALLOWED_MESSAGE_FIELDS.has(key));
  if (unexpectedFields.length > 0) {
    throw new MessageError(400, 'O corpo contém campos não permitidos.');
  }

  if (typeof payload.conteudo !== 'string' || payload.conteudo.trim().length === 0) {
    throw new MessageError(400, 'O conteúdo da mensagem é obrigatório.');
  }
  if (Array.from(payload.conteudo).length > 5000) {
    throw new MessageError(400, 'O conteúdo da mensagem deve ter no máximo 5000 caracteres.');
  }

  return payload.conteudo;
}

function mapMessageRows(rows, viewer) {
  return rows.map((row) => {
    let authorName;
    if (row.autor_perfil === 'administrador') {
      authorName = 'Administração';
    } else if (viewer.perfil === 'aluno') {
      authorName = 'Você';
    } else if (row.autor_nome === null) {
      authorName = 'Aluno anônimo';
    } else {
      authorName = row.autor_nome;
    }

    return {
      id: String(row.id),
      conteudo: row.conteudo,
      criado_em: row.criado_em,
      autor: { nome: authorName },
    };
  });
}

async function listFeedbackMessages(rawFeedbackId, authenticatedUser) {
  const feedbackId = normalizeId(rawFeedbackId, 'ID de feedback');
  const viewer = normalizeUser(authenticatedUser);
  const feedbackConditions = ['f.id = ?'];
  const feedbackValues = [feedbackId];

  if (viewer.perfil === 'aluno') {
    feedbackConditions.push('f.usuario_id = ?');
    feedbackValues.push(viewer.id);
  }

  const [feedbackRows] = await pool.execute(
    `SELECT CAST(f.id AS CHAR) AS id
     FROM feedbacks AS f
     WHERE ${feedbackConditions.join(' AND ')}
     LIMIT 1`,
    feedbackValues,
  );
  if (feedbackRows.length === 0) {
    throw new MessageError(404, 'Feedback não encontrado.');
  }

  const [messageRows] = await pool.execute(
    `SELECT CAST(m.id AS CHAR) AS id,
            m.conteudo,
            m.criado_em,
            u.perfil AS autor_perfil,
            CASE
              WHEN u.perfil = 'aluno' AND f.anonimo = FALSE THEN u.nome
              ELSE NULL
            END AS autor_nome
     FROM mensagens AS m
     INNER JOIN feedbacks AS f ON f.id = m.feedback_id
     INNER JOIN usuarios AS u ON u.id = m.autor_usuario_id
     WHERE m.feedback_id = ?
     ORDER BY m.criado_em ASC, m.id ASC`,
    [feedbackId],
  );

  return mapMessageRows(messageRows, viewer);
}

async function createFeedbackMessage(rawFeedbackId, payload, authenticatedUser) {
  const feedbackId = normalizeId(rawFeedbackId, 'ID de feedback');
  const viewer = normalizeUser(authenticatedUser);
  const content = validateMessagePayload(payload);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [feedbackRows] = await connection.execute(
      `SELECT CAST(id AS CHAR) AS id,
              CAST(usuario_id AS CHAR) AS usuario_id,
              anonimo,
              arquivado_em
       FROM feedbacks
       WHERE id = ?
       FOR UPDATE`,
      [feedbackId],
    );
    const feedback = feedbackRows[0];
    if (!feedback || (viewer.perfil === 'aluno' && feedback.usuario_id !== viewer.id)) {
      throw new MessageError(404, 'Feedback não encontrado.');
    }
    if (feedback.arquivado_em !== null) {
      throw new MessageError(409, 'Não é possível enviar mensagens em um feedback arquivado.');
    }

    const [insertResult] = await connection.execute(
      'INSERT INTO mensagens (feedback_id, autor_usuario_id, conteudo) VALUES (?, ?, ?)',
      [feedbackId, viewer.id, content],
    );
    const [messageRows] = await connection.execute(
      `SELECT CAST(m.id AS CHAR) AS id,
              m.conteudo,
              m.criado_em,
              u.perfil AS autor_perfil,
              CASE
                WHEN u.perfil = 'aluno' AND f.anonimo = FALSE THEN u.nome
                ELSE NULL
              END AS autor_nome
       FROM mensagens AS m
       INNER JOIN feedbacks AS f ON f.id = m.feedback_id
       INNER JOIN usuarios AS u ON u.id = m.autor_usuario_id
       WHERE m.id = ? AND m.feedback_id = ?
       LIMIT 1`,
      [insertResult.insertId, feedbackId],
    );
    if (messageRows.length !== 1) {
      throw new Error('A mensagem criada não pôde ser recuperada.');
    }

    const [message] = mapMessageRows(messageRows, viewer);
    await connection.commit();
    return message;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Não foi possível concluir ou reverter o envio da mensagem.',
      );
    }

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  createFeedbackMessage,
  listFeedbackMessages,
};
