import { useMemo, useState } from 'react';
import { profileService } from '../services/profileService';
import { useAuth } from '../hooks/useAuth';
import '../styles/profile.css';

function formatPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(() => ({
    nome: user?.nome || '',
    telefone: formatPhone(user?.telefone),
  }));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const initials = useMemo(() => {
    return (user?.nome || 'R')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }, [user?.nome]);

  const hasChanges = form.nome.trim() !== (user?.nome || '')
    || form.telefone !== formatPhone(user?.telefone);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === 'telefone' ? formatPhone(value) : value,
    }));
  }

  function resetForm() {
    setForm({ nome: user?.nome || '', telefone: formatPhone(user?.telefone) });
    setMessage({ type: '', text: '' });
  }

  async function saveProfile(event) {
    event.preventDefault();
    setMessage({ type: '', text: '' });

    const nome = form.nome.trim();
    const telefone = form.telefone.trim();
    const phoneDigits = telefone.replace(/\D/g, '');

    if (nome.length < 2) {
      setMessage({ type: 'error', text: 'Informe seu nome.' });
      return;
    }
    if (phoneDigits.length < 10) {
      setMessage({ type: 'error', text: 'Informe um telefone válido com DDD.' });
      return;
    }

    try {
      setSaving(true);
      const result = await profileService.update({ nome, telefone });
      // Usa o que o backend devolveu, se for a conta; senão aplica as mudanças localmente.
      const fromApi = result && result._id ? result : {};
      updateUser({ ...user, ...fromApi, nome, telefone });
      setMessage({ type: 'success', text: 'Dados atualizados com sucesso.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page profile-page">
      <div className="container profile-heading">
        <span className="eyebrow">Minha conta</span>
        <h1 className="page-heading">Seus dados.</h1>
        <p className="page-copy">Atualize seu nome e telefone sempre que precisar.</p>
      </div>

      <div className="container profile-grid">
        <aside className="profile-card surface">
          <div className="profile-avatar" aria-hidden="true">
            {user?.fotoUrl ? <img src={user.fotoUrl} alt="" /> : <span>{initials}</span>}
          </div>
          <strong>{user?.nome}</strong>
          <p>{user?.email}</p>
        </aside>

        <div className="profile-forms">
          <form className="surface profile-form" onSubmit={saveProfile} noValidate>
            <div className="profile-form__heading">
              <span className="badge">Dados pessoais</span>
              <h2>Editar conta</h2>
            </div>

            <div className="field">
              <label htmlFor="profile-nome">Nome</label>
              <input
                id="profile-nome"
                name="nome"
                value={form.nome}
                onChange={updateField}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="profile-telefone">Telefone</label>
                <input
                  id="profile-telefone"
                  name="telefone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="(11) 99999-9999"
                  value={form.telefone}
                  onChange={updateField}
                  autoComplete="tel"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="profile-email">E-mail</label>
                <input id="profile-email" value={user?.email || ''} disabled readOnly />
                <small>O e-mail não pode ser alterado.</small>
              </div>
            </div>

            {message.text ? (
              <p className={`form-message form-message--${message.type}`} role="status">{message.text}</p>
            ) : null}

            <div className="profile-form__actions">
              <button className="button button--primary" type="submit" disabled={saving || !hasChanges}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
              <button className="button button--quiet" type="button" onClick={resetForm} disabled={saving || !hasChanges}>
                Descartar
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
