import { apiRequest } from './api';

function getContaId() {
  const id = localStorage.getItem('id_conta');
  if (!id) throw new Error('Sua sessão expirou. Entre novamente.');
  return id;
}

export const profileService = {
  // Atualiza somente nome e telefone da conta logada.
  async update({ nome, telefone }) {
    const id = getContaId();
    return apiRequest(`/default/model_Conta/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ nome, telefone }),
    });
  },
};
