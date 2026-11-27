import { apiRequest } from './api';

function historyKey() {
  return `redae.redacoes.${localStorage.getItem('id_conta') || 'anonimo'}`;
}

// export const essayService = {
//   async create(payload) {
//     const id_conta = localStorage.getItem('id_conta');
//     if (!id_conta) throw new Error('Sua sessão expirou. Entre novamente.');

//     const result = await apiRequest('/redacao', {
//       method: 'POST',
//       body: JSON.stringify({
//         id_conta,
//         tema: payload.tema,
//         titulo: payload.titulo,
//         redacao: payload.redacao,
//       }),
//     });

//     const saved = {
//       ...result,
//       feedback: result.responseFeedback?.feedback || result.feedback?.feedback || 'Boa redação!',
//       nota: result.responseFeedback?.nota ?? result.feedback?.nota ?? 800,
//     };
//     const history = JSON.parse(localStorage.getItem(historyKey()) || '[]');
//     localStorage.setItem(historyKey(), JSON.stringify([saved, ...history]));
//     return saved;
//   },

//     list() {
//       return Promise.resolve(JSON.parse(localStorage.getItem(historyKey()) || '[]'));
//     },

//   getById(id) {
//     const history = JSON.parse(localStorage.getItem(historyKey()) || '[]');
//     const item = history.find((entry) => entry.redacao?._id === id || entry._id === id);
//     return item ? Promise.resolve(item) : Promise.reject(new Error('Redação não encontrada neste navegador.'));
//   },

//   getFeedbackByEssayId(id_redacao) {
//     return apiRequest(`/feedback/${encodeURIComponent(id_redacao)}`);
//   },
// };


export const essayService = {
  async create(payload) {
    const id_conta = localStorage.getItem('id_conta');

    if (!id_conta) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }

    const result = await apiRequest('/redacao', {
      method: 'POST',
      body: JSON.stringify({
        id_conta,
        tema: payload.tema,
        titulo: payload.titulo,
        redacao: payload.redacao,
      }),
    });

    return result;
  },

  async list() {
    const id_conta = localStorage.getItem('id_conta');

    if (!id_conta) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }

    // Busca as redações e os feedbacks no MongoDB
    const [redacoes, feedbacks] = await Promise.all([
      apiRequest(`/default/model_Redacoes/${id_conta}`),
      apiRequest(`/default/model_Feedbacks/${id_conta}`),
    ]);

    // Relaciona cada redação ao seu feedback
    return redacoes.map((redacao) => {
      const feedback = feedbacks.find(
        (item) => item.id_redacao === redacao._id
      );

      return {
        ...redacao,
        nota: feedback?.nota ?? 0,
        feedback: feedback?.feedback ?? 'Feedback ainda não disponível.',
      };
    }).reverse();
  },

  async getById(id) {
    const redacoes = await this.list();

    const item = redacoes.find(
      (redacao) => redacao._id === id
    );

    if (!item) {
      throw new Error('Redação não encontrada.');
    }

    return item;
  },

  async getFeedbackByEssayId(id_redacao) {
    const id_conta = localStorage.getItem('id_conta');

    if (!id_conta) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }

    const feedbacks = await apiRequest(
      `/default/model_Feedbacks/${id_conta}`
    );

    return feedbacks.find(
      (item) => item.id_redacao === id_redacao
    );
  },
};
