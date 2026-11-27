import { apiRequest } from './api';

export const authService = {
  register(payload) {
    return apiRequest('/conta', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(email, senha) {
    return apiRequest(`/conta/${encodeURIComponent(email)}/${encodeURIComponent(senha)}`);
  },
};
