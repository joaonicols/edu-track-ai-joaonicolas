/**
 * Repositório de Dados: UserRepository
 * Implementa o padrão Repository Pattern para desacoplamento e manipulação dos dados de usuários.
 * Persiste os dados localmente no LocalStorage com carga de dados inicial (Seed).
 */
class UserRepository {
  constructor(storageKey = 'mvp_usuarios_db') {
    this.storageKey = storageKey;
    this._inicializarRepositorio();
  }

  /**
   * Inicializa o armazenamento com dados padrão caso esteja vazio
   * @private
   */
  _inicializarRepositorio() {
    const dadosExistentes = this._obterDadosBrutos();
    if (!dadosExistentes || dadosExistentes.length === 0) {
      const usuariosIniciais = [
        new Usuario({
          id: 'usr_admin',
          login: 'admin',
          senha: '123456', // Em um ambiente de produção real utiliza-se hash criptografado
          situacao: 'Ativo',
          email: 'admin@sistema.com.br',
          telefone: '(11) 98765-4321',
          dataCadastro: new Date('2026-01-15T10:00:00Z').toISOString()
        }),
        new Usuario({
          id: 'usr_maria',
          login: 'maria.silva',
          senha: 'senha123',
          situacao: 'Ativo',
          email: 'maria.silva@empresa.com',
          telefone: '(21) 99887-1122',
          dataCadastro: new Date('2026-02-10T14:30:00Z').toISOString()
        }),
        new Usuario({
          id: 'usr_carlos',
          login: 'carlos.oliveira',
          senha: 'senha123',
          situacao: 'Pendente',
          email: 'carlos.oliveira@provedor.com',
          telefone: '(31) 97123-4567',
          dataCadastro: new Date('2026-02-28T09:15:00Z').toISOString()
        }),
        new Usuario({
          id: 'usr_joao',
          login: 'joao.souza',
          senha: 'senha123',
          situacao: 'Inativo',
          email: 'joao.souza@cliente.com',
          telefone: '(41) 98456-7890',
          dataCadastro: new Date('2026-03-01T16:45:00Z').toISOString()
        })
      ];
      this._salvarDadosBrutos(usuariosIniciais);
    }
  }

  /**
   * Obtém a lista de usuários do storage
   * @private
   * @returns {Array<Object>}
   */
  _obterDadosBrutos() {
    try {
      const json = localStorage.getItem(this.storageKey);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error('Erro ao ler do LocalStorage:', e);
      return [];
    }
  }

  /**
   * Salva a lista de usuários no storage
   * @private
   * @param {Array<Object>} lista
   */
  _salvarDadosBrutos(lista) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(lista));
    } catch (e) {
      console.error('Erro ao gravar no LocalStorage:', e);
      throw new Error('Não foi possível salvar os dados no armazenamento local.');
    }
  }

  /**
   * Salva um novo usuário no repositório
   * @param {Usuario|Object} dadosUsuario
   * @returns {{sucesso: boolean, usuario?: Usuario, mensagem?: string}}
   */
  salvar(dadosUsuario) {
    const usuario = dadosUsuario instanceof Usuario ? dadosUsuario : new Usuario(dadosUsuario);
    
    // Validação de dados
    const validacao = usuario.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    const lista = this._obterDadosBrutos();

    // Verificação de duplicidade de Login
    const loginExiste = lista.some(u => u.login.toLowerCase() === usuario.login.toLowerCase());
    if (loginExiste) {
      return { sucesso: false, mensagem: `O login "${usuario.login}" já está em uso por outro usuário.` };
    }

    // Verificação de duplicidade de E-mail
    const emailExiste = lista.some(u => u.email.toLowerCase() === usuario.email.toLowerCase());
    if (emailExiste) {
      return { sucesso: false, mensagem: `O e-mail "${usuario.email}" já está cadastrado no sistema.` };
    }

    lista.push(usuario);
    this._salvarDadosBrutos(lista);

    return {
      sucesso: true,
      usuario: new Usuario(usuario),
      mensagem: 'Usuário cadastrado com sucesso!'
    };
  }

  /**
   * Busca usuário por Login exato (case insensitive)
   * @param {string} login
   * @returns {Usuario|null}
   */
  buscarPorLogin(login) {
    if (!login) return null;
    const lista = this._obterDadosBrutos();
    const encontrado = lista.find(u => u.login.toLowerCase() === login.trim().toLowerCase());
    return encontrado ? new Usuario(encontrado) : null;
  }

  /**
   * Busca usuário por E-mail (case insensitive)
   * @param {string} email
   * @returns {Usuario|null}
   */
  buscarPorEmail(email) {
    if (!email) return null;
    const lista = this._obterDadosBrutos();
    const encontrado = lista.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    return encontrado ? new Usuario(encontrado) : null;
  }

  /**
   * Busca usuário por ID
   * @param {string} id
   * @returns {Usuario|null}
   */
  buscarPorId(id) {
    if (!id) return null;
    const lista = this._obterDadosBrutos();
    const encontrado = lista.find(u => u.id === id);
    return encontrado ? new Usuario(encontrado) : null;
  }

  /**
   * Lista todos os usuários cadastrados com suporte a busca e filtros
   * @param {Object} [filtros]
   * @param {string} [filtros.termo] - Termo para busca em login, e-mail ou telefone
   * @param {string} [filtros.situacao] - Filtro de situação ('Ativo', 'Inativo', 'Pendente')
   * @returns {Usuario[]}
   */
  listarTodos(filtros = {}) {
    let lista = this._obterDadosBrutos().map(u => new Usuario(u));

    if (filtros.situacao && filtros.situacao !== 'Todos') {
      lista = lista.filter(u => u.situacao === filtros.situacao);
    }

    if (filtros.termo) {
      const termo = filtros.termo.toLowerCase().trim();
      lista = lista.filter(u => 
        u.login.toLowerCase().includes(termo) ||
        u.email.toLowerCase().includes(termo) ||
        u.telefone.includes(termo)
      );
    }

    // Ordenação mais recentes primeiro
    return lista.sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro));
  }

  /**
   * Atualiza dados de um usuário existente
   * @param {string} id
   * @param {Object} novosDados
   * @returns {{sucesso: boolean, usuario?: Usuario, mensagem?: string}}
   */
  atualizar(id, novosDados) {
    const lista = this._obterDadosBrutos();
    const index = lista.findIndex(u => u.id === id);

    if (index === -1) {
      return { sucesso: false, mensagem: 'Usuário não encontrado.' };
    }

    const usuarioAtual = lista[index];

    // Verificar se o novo e-mail já existe em outro usuário
    if (novosDados.email && novosDados.email.toLowerCase() !== usuarioAtual.email.toLowerCase()) {
      const emailExiste = lista.some(u => u.id !== id && u.email.toLowerCase() === novosDados.email.toLowerCase());
      if (emailExiste) {
        return { sucesso: false, mensagem: 'Este e-mail já está sendo utilizado por outro usuário.' };
      }
    }

    // Mesclar dados
    const usuarioAtualizado = new Usuario({
      ...usuarioAtual,
      ...novosDados,
      id: usuarioAtual.id,
      login: usuarioAtual.login, // Login não é mutável
      dataCadastro: usuarioAtual.dataCadastro
    });

    const validacao = usuarioAtualizado.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    lista[index] = usuarioAtualizado;
    this._salvarDadosBrutos(lista);

    return {
      sucesso: true,
      usuario: usuarioAtualizado,
      mensagem: 'Usuário atualizado com sucesso!'
    };
  }

  /**
   * Exclui um usuário do repositório
   * @param {string} id
   * @returns {{sucesso: boolean, mensagem: string}}
   */
  excluir(id) {
    const lista = this._obterDadosBrutos();
    const novaLista = lista.filter(u => u.id !== id);

    if (lista.length === novaLista.length) {
      return { sucesso: false, mensagem: 'Usuário não encontrado para exclusão.' };
    }

    this._salvarDadosBrutos(novaLista);
    return { sucesso: true, mensagem: 'Usuário removido com sucesso.' };
  }

  /**
   * Redefine a senha de um usuário pelo login ou e-mail
   * @param {string} loginOuEmail
   * @param {string} novaSenha
   * @returns {{sucesso: boolean, mensagem: string}}
   */
  redefinirSenha(loginOuEmail, novaSenha) {
    if (!loginOuEmail || !novaSenha) {
      return { sucesso: false, mensagem: 'Informe o login/e-mail e a nova senha.' };
    }

    if (novaSenha.length < 4) {
      return { sucesso: false, mensagem: 'A nova senha deve ter no mínimo 4 caracteres.' };
    }

    const lista = this._obterDadosBrutos();
    const termo = loginOuEmail.trim().toLowerCase();
    const index = lista.findIndex(u => u.login.toLowerCase() === termo || u.email.toLowerCase() === termo);

    if (index === -1) {
      return { sucesso: false, mensagem: 'Nenhuma conta encontrada com o login ou e-mail informado.' };
    }

    lista[index].senha = novaSenha;
    this._salvarDadosBrutos(lista);

    return {
      sucesso: true,
      mensagem: `Senha redefinida com sucesso para o usuário "${lista[index].login}"!`
    };
  }

  /**
   * Restaura os dados padrão iniciais do MVP
   */
  restaurarDadosIniciais() {
    localStorage.removeItem(this.storageKey);
    this._inicializarRepositorio();
  }
}

// Exportação global
if (typeof window !== 'undefined') {
  window.UserRepository = UserRepository;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UserRepository;
}
