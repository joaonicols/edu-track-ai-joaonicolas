import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/Input/Input';
import { Button } from '../../components/Button/Button';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (val) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validações da Seção 12
    if (!name.trim()) {
      setError('O nome é obrigatório.');
      return;
    }
    if (!validateEmail(email.trim())) {
      setError('Por favor, informe um endereço de e-mail válido.');
      return;
    }
    if (!password) {
      setError('A senha é obrigatória.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }
    if (!confirmPassword) {
      setError('A confirmação de senha é obrigatória.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }

    try {
      setLoading(true);
      await signup(name.trim(), email.trim(), password);
      setSuccess('Conta criada com sucesso! Redirecionando para o login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Erro ao realizar cadastro.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-logo">🎓</div>
          <h2>Criar Conta Acadêmica</h2>
          <p>Cadastre-se para começar a monitorar suas disciplinas</p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="alert">
            <span>✅</span> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <Input
            label="Nome Completo"
            id="register-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Ana Maria Silva"
            required
            autoComplete="name"
          />

          <Input
            label="E-mail Acadêmico"
            id="register-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ex: ana.silva@universidade.edu.br"
            required
            autoComplete="email"
          />

          <Input
            label="Senha de Acesso"
            id="register-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            required
            autoComplete="new-password"
          />

          <Input
            label="Confirmar Senha"
            id="register-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Digite a mesma senha novamente"
            required
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {loading ? 'Criando Conta...' : 'Cadastrar e Começar'}
          </Button>
        </form>

        <div className="auth-footer">
          Já possui uma conta cadastrada?{' '}
          <Link to="/login" style={{ fontWeight: '600' }}>
            Fazer login
          </Link>
        </div>
      </div>
    </div>
  );
}
