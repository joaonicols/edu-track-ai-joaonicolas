/**
 * Modelo de Entidade: Usuário / Cliente
 * Representa a estrutura de dados solicitada no MVP
 */
class Usuario {
  /**
   * @param {Object} params
   * @param {string} [params.id]
   * @param {string} params.login - Login / Nome de usuário
   * @param {string} params.senha - Senha de acesso
   * @param {string} [params.situacao] - Situação cadastral: 'Ativo' | 'Inativo' | 'Pendente'
   * @param {string} params.email - E-mail de contato
   * @param {string} params.telefone - Telefone de contato
   * @param {string} [params.dataCadastro] - Data de criação ISO
   */
  constructor({ id, login, senha, situacao = 'Ativo', email, telefone, dataCadastro } = {}) {
    this.id = id || this.gerarId();
    this.login = (login || '').trim();
    this.senha = senha || '';
    this.situacao = situacao || 'Ativo';
    this.email = (email || '').trim().toLowerCase();
    this.telefone = (telefone || '').trim();
    this.dataCadastro = dataCadastro || new Date().toISOString();
  }

  /**
   * Gera um identificador único
   * @returns {string}
   */
  gerarId() {
    return 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
  }

  /**
   * Valida os campos obrigatórios da entidade
   * @returns {{valido: boolean, erros: string[]}}
   */
  validar() {
    const erros = [];

    if (!this.login || this.login.length < 3) {
      erros.push('O login deve ter pelo menos 3 caracteres.');
    }

    if (!this.senha || this.senha.length < 4) {
      erros.push('A senha deve ter pelo menos 4 caracteres.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email || !emailRegex.test(this.email)) {
      erros.push('Informe um e-mail válido.');
    }

    const digitsOnly = this.telefone.replace(/\D/g, '');
    if (!this.telefone || digitsOnly.length < 10) {
      erros.push('Informe um telefone válido com DDD (mínimo 10 dígitos).');
    }

    const situacoesValidas = ['Ativo', 'Inativo', 'Pendente'];
    if (!situacoesValidas.includes(this.situacao)) {
      erros.push('Situação inválida. Escolha entre: Ativo, Inativo ou Pendente.');
    }

    return {
      valido: erros.length === 0,
      erros
    };
  }

  /**
   * Retorna objeto seguro para exibição (sem expor a senha)
   */
  toPublicJSON() {
    return {
      id: this.id,
      login: this.login,
      situacao: this.situacao,
      email: this.email,
      telefone: this.telefone,
      dataCadastro: this.dataCadastro
    };
  }
}

// Exportação global
if (typeof window !== 'undefined') {
  window.Usuario = Usuario;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Usuario;
}
