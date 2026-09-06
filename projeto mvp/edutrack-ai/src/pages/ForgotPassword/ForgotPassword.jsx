import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Input } from '../../components/Input/Input';
import { Button } from '../../components/Button/Button';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!email) {
      setError('Por favor, informe seu endereço de e-mail.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.recovery({ email });
      if (res.success) {
        setMessage(res.message || 'Instruções de recuperação foram enviadas para seu e-mail.');
      } else {
        setError(res.error || 'Não foi possível localizar o e-mail informado.');
      }
    } catch (err) {
      setError(err.message || 'Erro ao processar solicitação de recuperação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-logo">🔑</div>
          <h2>Recuperar Senha</h2>
          <p>Informe seu e-mail para receber as orientações de redefinição</p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {message && (
          <div className="alert alert-success" role="alert">
            <span>✉️</span> {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <Input
            label="E-mail Cadastrado"
            id="recovery-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu.email@faculdade.edu.br"
            required
            autoComplete="email"
          />

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {loading ? 'Enviando...' : 'Recuperar Senha'}
          </Button>
        </form>

        <div className="auth-footer">
          Lembrou sua senha?{' '}
          <Link to="/login" style={{ fontWeight: '600' }}>
            Voltar ao Login
          </Link>
        </div>
      </div>
    </div>
  );
}
