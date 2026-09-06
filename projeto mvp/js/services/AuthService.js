/**
 * Serviço de Autenticação e Sessão: AuthService
 * Coordena as regras de negócio de autenticação, login, logout e sessão
 */
class AuthService {
  /**
   * @param {UserRepository} userRepository
   */
  constructor(userRepository) {
    this.userRepository = userRepository;
    this.sessionKey = 'mvp_sessao_ativa';
  }

  /**
   * Realiza a autenticação com Login e Senha
   * @param {string} loginOuEmail
   * @param {string} senha
   * @returns {{sucesso: boolean, usuario?: Object, mensagem: string}}
   */
  login(loginOuEmail, senha) {
    if (!loginOuEmail || !loginOuEmail.trim()) {
      return { sucesso: false, mensagem: 'Por favor, informe seu login ou e-mail.' };
    }

    if (!senha) {
      return { sucesso: false, mensagem: 'Por favor, informe sua senha de acesso.' };
    }

    const loginTermo = loginOuEmail.trim().toLowerCase();
    let usuario = this.userRepository.buscarPorLogin(loginTermo);
    
    // Se não encontrou por login, tenta buscar por e-mail
    if (!usuario) {
      usuario = this.userRepository.buscarPorEmail(loginTermo);
    }

    if (!usuario) {
      return { sucesso: false, mensagem: 'Usuário não encontrado. Verifique seu login ou faça o cadastro.' };
    }

    // Validação da senha
    if (usuario.senha !== senha) {
      return { sucesso: false, mensagem: 'Senha incorreta. Tente novamente ou use "Esqueci minha senha".' };
    }

    // Validação da Situação Cadastral
    if (usuario.situacao === 'Inativo') {
      return { sucesso: false, mensagem: 'Seu cadastro está inativo no momento. Entre em contato com o suporte.' };
    }

    if (usuario.situacao === 'Pendente') {
      return { sucesso: false, mensagem: 'Seu cadastro está pendente de aprovação cadastral.' };
    }

    // Grava a sessão do usuário autenticado
    const sessao = usuario.toPublicJSON();
    sessionStorage.setItem(this.sessionKey, JSON.stringify(sessao));

    return {
      sucesso: true,
      usuario: sessao,
      mensagem: `Bem-vindo(a), ${usuario.login}!`
    };
  }

  /**
   * Registra um novo usuário no repositório
   * @param {Object} dadosUsuario
   * @returns {{sucesso: boolean, usuario?: Object, mensagem: string}}
   */
  cadastrar(dadosUsuario) {
    const resultado = this.userRepository.salvar(dadosUsuario);
    if (resultado.sucesso && resultado.usuario) {
      return {
        sucesso: true,
        usuario: resultado.usuario.toPublicJSON(),
        mensagem: 'Cadastro realizado com sucesso! Você já pode realizar o login.'
      };
    }
    return resultado;
  }

  /**
   * Obtém o usuário atualmente conectado na sessão
   * @returns {Object|null}
   */
  obterUsuarioLogado() {
    try {
      const json = sessionStorage.getItem(this.sessionKey);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Verifica se há alguém autenticado
   * @returns {boolean}
   */
  estaAutenticado() {
    return this.obterUsuarioLogado() !== null;
  }

  /**
   * Encerra a sessão atual
   */
  logout() {
    sessionStorage.removeItem(this.sessionKey);
  }

  /**
   * Recuperação de senha
   * @param {string} loginOuEmail
   * @param {string} novaSenha
   * @returns {{sucesso: boolean, mensagem: string}}
   */
  recuperarSenha(loginOuEmail, novaSenha) {
    return this.userRepository.redefinirSenha(loginOuEmail, novaSenha);
  }
}

if (typeof window !== 'undefined') {
  window.AuthService = AuthService;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthService;
}
