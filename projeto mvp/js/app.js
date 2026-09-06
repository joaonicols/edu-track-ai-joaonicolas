/**
 * Controlador Geral da Aplicação: app.js
 * Gerencia conexão com banco de dados SQL Server, navegação de abas,
 * Drawer responsivo móvel, renderização de tabelas e modais de CRUD.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Inicialização dos Repositórios, API e Serviços
  const apiClient = new ApiClient();
  const userRepository = new UserRepository();
  const empresaRepo = new EmpresaRepository('mvp_empresa_', apiClient);
  const authService = new AuthService(userRepository);
  const notify = new NotificationService();

  // 2. Elementos DOM - Telas & Layout Responsivo
  const authView = document.getElementById('auth-view');
  const dashboardView = document.getElementById('dashboard-view');
  const sidebarMenu = document.getElementById('sidebar-menu');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const btnMobileMenu = document.getElementById('btn-mobile-menu');
  const btnCloseSidebar = document.getElementById('btn-close-sidebar');

  // Elementos DOM - Indicador do Banco de Dados
  const btnDbStatus = document.getElementById('btn-db-status');
  const dbStatusLabel = document.getElementById('db-status-label');
  const modalDbStatus = document.getElementById('modal-db-status');
  const modalDbStatusBadge = document.getElementById('modal-db-status-badge');
  const modalDbDetalhes = document.getElementById('modal-db-detalhes');
  const btnRetestarConexao = document.getElementById('btn-retestar-conexao');

  // Elementos DOM - Login & Topo
  const loginForm = document.getElementById('login-form');
  const loginInput = document.getElementById('login-input');
  const senhaInput = document.getElementById('senha-input');
  const btnToggleSenha = document.getElementById('btn-toggle-senha');
  const btnAbrirEsqueciSenha = document.getElementById('btn-abrir-esqueci-senha');
  const btnAbrirCadastro = document.getElementById('btn-abrir-cadastro');

  const sidebarUserAvatar = document.getElementById('sidebar-user-avatar');
  const sidebarUserName = document.getElementById('sidebar-user-name');
  const btnSidebarLogout = document.getElementById('btn-sidebar-logout');
  const viewTitleText = document.getElementById('view-title-text');
  const topbarActionsContainer = document.getElementById('topbar-actions-container');

  // Abas do Dashboard
  const navItems = document.querySelectorAll('.nav-item');
  const tabContents = document.querySelectorAll('.tab-content');

  // Aba 1: Usuários
  const statTotal = document.getElementById('stat-total');
  const statAtivos = document.getElementById('stat-ativos');
  const statPendentes = document.getElementById('stat-pendentes');
  const statInativos = document.getElementById('stat-inativos');
  const tabelaUsuariosBody = document.getElementById('tabela-usuarios-body');
  const tabelaEmptyState = document.getElementById('tabela-empty-state');
  const inputBuscaTabela = document.getElementById('input-busca-tabela');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // Aba 2: Funcionários
  const statFuncTotal = document.getElementById('stat-func-total');
  const statFuncFolha = document.getElementById('stat-func-folha');
  const statFuncDeps = document.getElementById('stat-func-deps');
  const tabelaFuncBody = document.getElementById('tabela-func-body');
  const tabelaFuncEmpty = document.getElementById('tabela-func-empty');
  const inputBuscaFunc = document.getElementById('input-busca-func');
  const filtroFuncDepartamento = document.getElementById('filtro-func-departamento');

  // Aba 3: Departamentos
  const tabelaDeptBody = document.getElementById('tabela-dept-body');
  const inputBuscaDept = document.getElementById('input-busca-dept');

  // Aba 4: Projetos
  const tabelaProjBody = document.getElementById('tabela-proj-body');
  const inputBuscaProj = document.getElementById('input-busca-proj');

  // Aba 5: Alocações
  const tabelaAlocBody = document.getElementById('tabela-aloc-body');
  const tabelaAlocEmpty = document.getElementById('tabela-aloc-empty');
  const inputBuscaAloc = document.getElementById('input-busca-aloc');
  const filtroAlocProjeto = document.getElementById('filtro-aloc-projeto');

  // Modais
  const modalCadastro = document.getElementById('modal-cadastro');
  const formCadastro = document.getElementById('form-cadastro');
  const cadTelefone = document.getElementById('cad-telefone');

  const modalEsqueciSenha = document.getElementById('modal-esqueci-senha');
  const formEsqueciSenha = document.getElementById('form-esqueci-senha');

  const modalEditarSituacao = document.getElementById('modal-editar-situacao');
  const formEditarSituacao = document.getElementById('form-editar-situacao');

  const modalFuncionario = document.getElementById('modal-funcionario');
  const formFuncionario = document.getElementById('form-funcionario');
  const funcCpf = document.getElementById('func-cpf');
  const funcDnr = document.getElementById('func-dnr');
  const funcSupervisor = document.getElementById('func-supervisor');

  const modalDepartamento = document.getElementById('modal-departamento');
  const formDepartamento = document.getElementById('form-departamento');
  const deptGerente = document.getElementById('dept-gerente');

  const modalProjeto = document.getElementById('modal-projeto');
  const formProjeto = document.getElementById('form-projeto');
  const projDnr = document.getElementById('proj-dnr');

  const modalAlocacao = document.getElementById('modal-alocacao');
  const formAlocacao = document.getElementById('form-alocacao');
  const alocFuncionario = document.getElementById('aloc-funcionario');
  const alocProjeto = document.getElementById('aloc-projeto');

  let abaAtiva = 'tab-usuarios';
  let filtroSituacaoAtual = 'Todos';

  // =========================================================================
  // 3. VERIFICAÇÃO E DIAGNÓSTICO DO BANCO DE DADOS (SQL SERVER)
  // =========================================================================

  async function atualizarStatusBancoDeDados() {
    dbStatusLabel.textContent = 'Verificando...';
    const status = await apiClient.verificarConexaoBanco();

    if (status.conectado) {
      btnDbStatus.className = 'db-status-badge online';
      dbStatusLabel.textContent = 'SQL Server (Conectado)';
      modalDbStatusBadge.className = 'badge-status ativo';
      modalDbStatusBadge.textContent = 'Conectado';
      modalDbDetalhes.textContent = `Conexão ativa com ${status.banco} - Base: ${status.database}`;
    } else {
      btnDbStatus.className = 'db-status-badge offline';
      dbStatusLabel.textContent = 'Modo Local (Offline)';
      modalDbStatusBadge.className = 'badge-status pendente';
      modalDbStatusBadge.textContent = 'Modo Local';
      modalDbDetalhes.textContent = 'Servidor API/SQL Server offline. Os dados estão sendo salvos com persistência local.';
    }
  }

  // Verificar na inicialização
  await atualizarStatusBancoDeDados();

  if (btnDbStatus) {
    btnDbStatus.addEventListener('click', () => abrirModal(modalDbStatus));
  }

  if (btnRetestarConexao) {
    btnRetestarConexao.addEventListener('click', async () => {
      notify.info('Testando conexão com o SQL Server...');
      await atualizarStatusBancoDeDados();
      if (apiClient.statusConexao.conectado) {
        notify.sucesso('Conexão com SQL Server estabelecida com sucesso!');
      } else {
        notify.aviso('Servidor offline. Para conectar, execute iniciar_servidor.bat');
      }
    });
  }

  // =========================================================================
  // 4. CONTROLE DA GAVETA RESPONSIVA (DRAWER MOBILE)
  // =========================================================================

  function abrirSidebarMobile() {
    sidebarMenu.classList.add('open');
    sidebarOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function fecharSidebarMobile() {
    sidebarMenu.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (btnMobileMenu) btnMobileMenu.addEventListener('click', abrirSidebarMobile);
  if (btnCloseSidebar) btnCloseSidebar.addEventListener('click', fecharSidebarMobile);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', fecharSidebarMobile);

  // =========================================================================
  // 5. NAVEGAÇÃO ENTRE TELAS E ABAS DO MENU
  // =========================================================================

  function exibirTelaDashboard(usuario) {
    authView.classList.remove('active');
    dashboardView.classList.add('active');

    sidebarUserName.textContent = usuario.login;
    sidebarUserAvatar.textContent = usuario.login.charAt(0).toUpperCase();

    alternarAba(abaAtiva);
  }

  function exibirTelaLogin() {
    dashboardView.classList.remove('active');
    authView.classList.add('active');
    fecharSidebarMobile();
    loginForm.reset();
  }

  function alternarAba(targetTabId) {
    abaAtiva = targetTabId;

    navItems.forEach(item => {
      if (item.getAttribute('data-tab') === targetTabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    tabContents.forEach(tab => {
      if (tab.id === targetTabId) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    fecharSidebarMobile();
    atualizarTopbarContextual(targetTabId);

    switch (targetTabId) {
      case 'tab-usuarios':
        carregarAbaUsuarios();
        break;
      case 'tab-funcionarios':
        carregarAbaFuncionarios();
        break;
      case 'tab-departamentos':
        carregarAbaDepartamentos();
        break;
      case 'tab-projetos':
        carregarAbaProjetos();
        break;
      case 'tab-alocacoes':
        carregarAbaAlocacoes();
        break;
    }
  }

  function atualizarTopbarContextual(tabId) {
    topbarActionsContainer.innerHTML = '';

    const titulos = {
      'tab-usuarios': 'Gestão de Usuários & Acessos',
      'tab-funcionarios': 'Cadastro de Funcionários',
      'tab-departamentos': 'Cadastro de Departamentos',
      'tab-projetos': 'Cadastro de Projetos',
      'tab-alocacoes': 'Alocações (Proj x Func)'
    };

    viewTitleText.textContent = titulos[tabId] || 'Portal Corporativo';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary';

    if (tabId === 'tab-usuarios') {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span>+ Novo Usuário</span>`;
      btn.onclick = () => {
        formCadastro.reset();
        document.getElementById('cad-situacao').value = 'Ativo';
        abrirModal(modalCadastro);
      };
    } else if (tabId === 'tab-funcionarios') {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span>+ Novo Funcionário</span>`;
      btn.onclick = () => abrirModalNovoFuncionario();
    } else if (tabId === 'tab-departamentos') {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span>+ Novo Depto</span>`;
      btn.onclick = () => abrirModalNovoDepartamento();
    } else if (tabId === 'tab-projetos') {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span>+ Novo Projeto</span>`;
      btn.onclick = () => abrirModalNovoProjeto();
    } else if (tabId === 'tab-alocacoes') {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span>+ Nova Alocação</span>`;
      btn.onclick = () => abrirModalNovaAlocacao();
    }

    topbarActionsContainer.appendChild(btn);
  }

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabId = item.getAttribute('data-tab');
      alternarAba(tabId);
    });
  });

  // =========================================================================
  // 6. MÁSCARAS DE INPUT
  // =========================================================================

  function aplicarMascaraTelefone(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      let valor = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (valor.length > 10) {
        valor = valor.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      } else if (valor.length > 5) {
        valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
      } else if (valor.length > 2) {
        valor = valor.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
      } else if (valor.length > 0) {
        valor = valor.replace(/^(\d{0,2})/, '($1');
      }
      e.target.value = valor;
    });
  }

  function aplicarMascaraCpf(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      let valor = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (valor.length > 9) {
        valor = valor.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2})/, '$1.$2.$3-$4');
      } else if (valor.length > 6) {
        valor = valor.replace(/^(\d{3})(\d{3})(\d{0,3})/, '$1.$2.$3');
      } else if (valor.length > 3) {
        valor = valor.replace(/^(\d{3})(\d{0,3})/, '$1.$2');
      }
      e.target.value = valor;
    });
  }

  aplicarMascaraTelefone(cadTelefone);
  aplicarMascaraCpf(funcCpf);

  // =========================================================================
  // 7. LOGIN & SESSÃO
  // =========================================================================

  btnToggleSenha.addEventListener('click', () => {
    const isPassword = senhaInput.type === 'password';
    senhaInput.type = isPassword ? 'text' : 'password';
  });

  window.preencherLogin = (login, senha) => {
    loginInput.value = login;
    senhaInput.value = senha;
    notify.info(`Preenchido: ${login}`);
    loginInput.focus();
  };

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const resultado = authService.login(loginInput.value, senhaInput.value);

    if (resultado.sucesso) {
      notify.sucesso(resultado.mensagem);
      exibirTelaDashboard(resultado.usuario);
    } else {
      notify.erro(resultado.mensagem);
    }
  });

  btnSidebarLogout.addEventListener('click', () => {
    authService.logout();
    notify.info('Sessão encerrada.');
    exibirTelaLogin();
  });

  // =========================================================================
  // 8. CONTROLE GLOBAL DE MODAIS
  // =========================================================================

  function abrirModal(modal) { modal.classList.add('open'); }
  function fecharModal(modal) { modal.classList.remove('open'); }

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-backdrop');
      if (modal) fecharModal(modal);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) fecharModal(modal);
    });
  });

  btnAbrirCadastro.addEventListener('click', () => {
    formCadastro.reset();
    document.getElementById('cad-situacao').value = 'Ativo';
    abrirModal(modalCadastro);
  });

  btnAbrirEsqueciSenha.addEventListener('click', () => {
    formEsqueciSenha.reset();
    if (loginInput.value) document.getElementById('rec-login-email').value = loginInput.value;
    abrirModal(modalEsqueciSenha);
  });

  // =========================================================================
  // 9. MÓDULO 1: USUÁRIOS
  // =========================================================================

  function carregarAbaUsuarios() {
    atualizarEstatisticasUsuarios();
    renderizarTabelaUsuarios();
  }

  function atualizarEstatisticasUsuarios() {
    const todos = userRepository.listarTodos();
    statTotal.textContent = todos.length;
    statAtivos.textContent = todos.filter(u => u.situacao === 'Ativo').length;
    statPendentes.textContent = todos.filter(u => u.situacao === 'Pendente').length;
    statInativos.textContent = todos.filter(u => u.situacao === 'Inativo').length;
  }

  function renderizarTabelaUsuarios() {
    const lista = userRepository.listarTodos({
      termo: inputBuscaTabela.value,
      situacao: filtroSituacaoAtual
    });

    tabelaUsuariosBody.innerHTML = '';
    if (lista.length === 0) {
      tabelaEmptyState.style.display = 'block';
      return;
    }
    tabelaEmptyState.style.display = 'none';

    lista.forEach(u => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${escapeHtml(u.login)}</strong> ${u.id === 'usr_admin' ? '<span class="pill-relational" style="background:#e0e7ff;color:#4338ca;">Admin</span>' : ''}</td>
        <td>${escapeHtml(u.email)}</td>
        <td>${escapeHtml(u.telefone)}</td>
        <td><span class="badge-status ${u.situacao.toLowerCase()}">${u.situacao}</span></td>
        <td style="color: var(--text-muted); font-size: 0.8rem;">${formatarData(u.dataCadastro)}</td>
        <td style="text-align: right;">
          <div class="action-buttons" style="justify-content: flex-end;">
            <button type="button" class="action-btn" title="Alterar Situação" onclick="abrirModalEditarSituacao('${u.id}', '${u.login}', '${u.situacao}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
            </button>
            <button type="button" class="action-btn delete" title="Excluir" onclick="confirmarExclusaoUsuario('${u.id}', '${u.login}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tabelaUsuariosBody.appendChild(tr);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filtroSituacaoAtual = btn.getAttribute('data-filter');
      renderizarTabelaUsuarios();
    });
  });

  inputBuscaTabela.addEventListener('input', renderizarTabelaUsuarios);

  formCadastro.addEventListener('submit', (e) => {
    e.preventDefault();
    const login = document.getElementById('cad-login').value.trim();
    const senha = document.getElementById('cad-senha').value;
    const confirmaSenha = document.getElementById('cad-confirma-senha').value;
    const email = document.getElementById('cad-email').value.trim();
    const telefone = cadTelefone.value.trim();
    const situacao = document.getElementById('cad-situacao').value;

    if (senha !== confirmaSenha) {
      notify.aviso('As senhas digitadas não coincidem.');
      return;
    }

    const res = authService.cadastrar({ login, senha, email, telefone, situacao });
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalCadastro);
      formCadastro.reset();
      if (authService.estaAutenticado()) carregarAbaUsuarios();
    } else {
      notify.erro(res.mensagem);
    }
  });

  formEsqueciSenha.addEventListener('submit', (e) => {
    e.preventDefault();
    const termo = document.getElementById('rec-login-email').value.trim();
    const nova = document.getElementById('rec-nova-senha').value;
    const conf = document.getElementById('rec-confirma-senha').value;

    if (nova !== conf) {
      notify.aviso('As senhas não coincidem.');
      return;
    }

    const res = authService.recuperarSenha(termo, nova);
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalEsqueciSenha);
      formEsqueciSenha.reset();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.abrirModalEditarSituacao = (id, login, situacao) => {
    document.getElementById('edit-usuario-id').value = id;
    document.getElementById('edit-usuario-login').textContent = login;
    document.getElementById('edit-nova-situacao').value = situacao;
    abrirModal(modalEditarSituacao);
  };

  formEditarSituacao.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-usuario-id').value;
    const situacao = document.getElementById('edit-nova-situacao').value;
    const res = userRepository.atualizar(id, { situacao });

    if (res.sucesso) {
      notify.sucesso('Situação atualizada no banco de dados!');
      fecharModal(modalEditarSituacao);
      carregarAbaUsuarios();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.confirmarExclusaoUsuario = (id, login) => {
    const usuarioAtual = authService.obterUsuarioLogado();
    if (usuarioAtual && usuarioAtual.id === id) {
      notify.aviso('Você não pode excluir sua própria conta conectada.');
      return;
    }
    if (confirm(`Excluir o usuário "${login}"?`)) {
      const res = userRepository.excluir(id);
      if (res.sucesso) {
        notify.sucesso(res.mensagem);
        carregarAbaUsuarios();
      } else {
        notify.erro(res.mensagem);
      }
    }
  };

  // =========================================================================
  // 10. MÓDULO 2: FUNCIONÁRIOS (CREATE TABLE FUNCIONARIO)
  // =========================================================================

  function carregarAbaFuncionarios() {
    atualizarEstatisticasFuncionarios();
    carregarFiltroDepartamentosFuncionario();
    renderizarTabelaFuncionarios();
  }

  function atualizarEstatisticasFuncionarios() {
    const funcs = empresaRepo.listarFuncionarios();
    statFuncTotal.textContent = funcs.length;

    const totalFolha = funcs.reduce((acc, f) => acc + (f.salario || 0), 0);
    statFuncFolha.textContent = formatarMoeda(totalFolha);

    const deptsUnicos = new Set(funcs.map(f => f.dnr).filter(Boolean));
    statFuncDeps.textContent = deptsUnicos.size;
  }

  function carregarFiltroDepartamentosFuncionario() {
    const deps = empresaRepo.listarDepartamentos();
    const valorAtual = filtroFuncDepartamento.value;

    filtroFuncDepartamento.innerHTML = '<option value="Todos">Todos os Departamentos</option>';
    deps.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.dNumero;
      opt.textContent = `${d.dNumero} - ${d.dNome}`;
      filtroFuncDepartamento.appendChild(opt);
    });

    filtroFuncDepartamento.value = valorAtual || 'Todos';
  }

  function renderizarTabelaFuncionarios() {
    const termo = inputBuscaFunc.value;
    const dnr = filtroFuncDepartamento.value;

    const lista = empresaRepo.obterFuncionariosComJoins({ termo, dnr });
    tabelaFuncBody.innerHTML = '';

    if (lista.length === 0) {
      tabelaFuncEmpty.style.display = 'block';
      return;
    }
    tabelaFuncEmpty.style.display = 'none';

    lista.forEach(f => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><code>${f.getCpfFormatado()}</code></td>
        <td><strong>${escapeHtml(f.getNomeCompleto())}</strong></td>
        <td>${f.dataNasc ? formatarDataSimples(f.dataNasc) : '-'}</td>
        <td style="font-weight: 600; color: #047857;">${f.salario !== null ? formatarMoeda(f.salario) : '-'}</td>
        <td><span class="pill-relational dept">${f.dnr ? `${f.dnr} - ${escapeHtml(f.departamentoNome)}` : 'Sem depto'}</span></td>
        <td><span class="pill-relational sup">${escapeHtml(f.supervisorNome)}</span></td>
        <td style="text-align: right;">
          <div class="action-buttons" style="justify-content: flex-end;">
            <button type="button" class="action-btn" title="Editar Funcionário" onclick="abrirModalEditarFuncionario('${f.cpf}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
            </button>
            <button type="button" class="action-btn delete" title="Excluir Funcionário" onclick="confirmarExclusaoFuncionario('${f.cpf}', '${f.getNomeCompleto()}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tabelaFuncBody.appendChild(tr);
    });
  }

  inputBuscaFunc.addEventListener('input', renderizarTabelaFuncionarios);
  filtroFuncDepartamento.addEventListener('change', renderizarTabelaFuncionarios);

  function popularSelectsFuncionario(cpfIgnorar = null) {
    const deps = empresaRepo.listarDepartamentos();
    funcDnr.innerHTML = '<option value="">-- Selecione o Departamento --</option>';
    deps.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.dNumero;
      opt.textContent = `${d.dNumero} - ${d.dNome}`;
      funcDnr.appendChild(opt);
    });

    const funcs = empresaRepo.listarFuncionarios();
    funcSupervisor.innerHTML = '<option value="">-- Nenhum Supervisor --</option>';
    funcs.forEach(f => {
      if (cpfIgnorar && f.cpf === cpfIgnorar) return;
      const opt = document.createElement('option');
      opt.value = f.cpf;
      opt.textContent = `${f.getNomeCompleto()} (${f.getCpfFormatado()})`;
      funcSupervisor.appendChild(opt);
    });
  }

  function abrirModalNovoFuncionario() {
    formFuncionario.reset();
    document.getElementById('modal-func-title').textContent = 'Cadastrar Funcionário';
    funcCpf.removeAttribute('readonly');
    popularSelectsFuncionario();
    abrirModal(modalFuncionario);
  }

  window.abrirModalEditarFuncionario = (cpf) => {
    const f = empresaRepo.buscarFuncionarioPorCpf(cpf);
    if (!f) return;

    document.getElementById('modal-func-title').textContent = `Editar Funcionário: ${f.getNomeCompleto()}`;
    funcCpf.value = f.getCpfFormatado();
    funcCpf.setAttribute('readonly', 'true');
    document.getElementById('func-pnome').value = f.pNome;
    document.getElementById('func-snome').value = f.sNome;
    document.getElementById('func-datanasc').value = f.dataNasc || '';
    document.getElementById('func-salario').value = f.salario !== null ? f.salario : '';

    popularSelectsFuncionario(f.cpf);
    funcDnr.value = f.dnr || '';
    funcSupervisor.value = f.supervisorCpf || '';

    abrirModal(modalFuncionario);
  };

  formFuncionario.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = {
      cpf: funcCpf.value,
      pNome: document.getElementById('func-pnome').value,
      sNome: document.getElementById('func-snome').value,
      dataNasc: document.getElementById('func-datanasc').value,
      salario: document.getElementById('func-salario').value,
      dnr: funcDnr.value,
      supervisorCpf: funcSupervisor.value
    };

    const res = empresaRepo.salvarFuncionario(dados);
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalFuncionario);
      carregarAbaFuncionarios();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.confirmarExclusaoFuncionario = (cpf, nome) => {
    if (confirm(`Tem certeza que deseja excluir o(a) funcionário(a) "${nome}" do banco de dados?`)) {
      const res = empresaRepo.excluirFuncionario(cpf);
      if (res.sucesso) {
        notify.sucesso(res.mensagem);
        carregarAbaFuncionarios();
      } else {
        notify.erro(res.mensagem);
      }
    }
  };

  // =========================================================================
  // 11. MÓDULO 3: DEPARTAMENTOS
  // =========================================================================

  function carregarAbaDepartamentos() {
    renderizarTabelaDepartamentos();
  }

  function renderizarTabelaDepartamentos() {
    const termo = inputBuscaDept.value.toLowerCase().trim();
    let deps = empresaRepo.listarDepartamentos();
    const funcs = empresaRepo.listarFuncionarios();

    if (termo) {
      deps = deps.filter(d => d.dNome.toLowerCase().includes(termo) || d.dNumero.toString().includes(termo));
    }

    tabelaDeptBody.innerHTML = '';
    deps.forEach(d => {
      const gerente = d.gerenteCpf ? funcs.find(f => f.cpf === d.gerenteCpf) : null;
      const totalFuncs = funcs.filter(f => f.dnr === d.dNumero).length;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color: var(--primary);">#${d.dNumero}</strong></td>
        <td><strong>${escapeHtml(d.dNome)}</strong></td>
        <td><span class="pill-relational sup">${gerente ? escapeHtml(gerente.getNomeCompleto()) : 'Nenhum'}</span></td>
        <td>${d.dataInicioGerente ? formatarDataSimples(d.dataInicioGerente) : '-'}</td>
        <td><span class="pill-relational hours">${totalFuncs} colaborador(es)</span></td>
        <td style="text-align: right;">
          <div class="action-buttons" style="justify-content: flex-end;">
            <button type="button" class="action-btn" title="Editar" onclick="abrirModalEditarDepartamento(${d.dNumero})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
            </button>
            <button type="button" class="action-btn delete" title="Excluir" onclick="confirmarExclusaoDepartamento(${d.dNumero}, '${d.dNome}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tabelaDeptBody.appendChild(tr);
    });
  }

  inputBuscaDept.addEventListener('input', renderizarTabelaDepartamentos);

  function popularSelectGerentes() {
    const funcs = empresaRepo.listarFuncionarios();
    deptGerente.innerHTML = '<option value="">-- Selecione o Gerente --</option>';
    funcs.forEach(f => {
      const opt = document.createElement('option');
      opt.value = f.cpf;
      opt.textContent = `${f.getNomeCompleto()} (${f.getCpfFormatado()})`;
      deptGerente.appendChild(opt);
    });
  }

  function abrirModalNovoDepartamento() {
    formDepartamento.reset();
    document.getElementById('modal-dept-title').textContent = 'Cadastrar Departamento';
    document.getElementById('dept-numero').removeAttribute('readonly');
    popularSelectGerentes();
    abrirModal(modalDepartamento);
  }

  window.abrirModalEditarDepartamento = (dNumero) => {
    const d = empresaRepo.buscarDepartamentoPorNumero(dNumero);
    if (!d) return;

    document.getElementById('modal-dept-title').textContent = `Editar Departamento #${d.dNumero}`;
    document.getElementById('dept-numero').value = d.dNumero;
    document.getElementById('dept-numero').setAttribute('readonly', 'true');
    document.getElementById('dept-nome').value = d.dNome;
    document.getElementById('dept-data-inicio').value = d.dataInicioGerente || '';

    popularSelectGerentes();
    deptGerente.value = d.gerenteCpf || '';

    abrirModal(modalDepartamento);
  };

  formDepartamento.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = {
      dNumero: document.getElementById('dept-numero').value,
      dNome: document.getElementById('dept-nome').value,
      gerenteCpf: deptGerente.value,
      dataInicioGerente: document.getElementById('dept-data-inicio').value
    };

    const res = empresaRepo.salvarDepartamento(dados);
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalDepartamento);
      carregarAbaDepartamentos();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.confirmarExclusaoDepartamento = (dNumero, dNome) => {
    if (confirm(`Excluir o departamento "${dNome}" (#${dNumero}) do banco de dados?`)) {
      const res = empresaRepo.excluirDepartamento(dNumero);
      if (res.sucesso) {
        notify.sucesso(res.mensagem);
        carregarAbaDepartamentos();
      } else {
        notify.erro(res.mensagem);
      }
    }
  };

  // =========================================================================
  // 12. MÓDULO 4: PROJETOS
  // =========================================================================

  function carregarAbaProjetos() {
    renderizarTabelaProjetos();
  }

  function renderizarTabelaProjetos() {
    const termo = inputBuscaProj.value;
    const lista = empresaRepo.obterProjetosComJoins({ termo });

    tabelaProjBody.innerHTML = '';
    lista.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color: var(--secondary);">#${p.projNumero}</strong></td>
        <td><strong>${escapeHtml(p.projNome)}</strong></td>
        <td>${escapeHtml(p.projLocal || '-')}</td>
        <td><span class="pill-relational dept">${p.dnr ? `${p.dnr} - ${escapeHtml(p.departamentoNome)}` : '-'}</span></td>
        <td><span class="pill-relational sup">${p.totalFuncionarios} membro(s)</span></td>
        <td><span class="pill-relational hours">${p.totalHoras} h/sem</span></td>
        <td style="text-align: right;">
          <div class="action-buttons" style="justify-content: flex-end;">
            <button type="button" class="action-btn" title="Editar Projeto" onclick="abrirModalEditarProjeto(${p.projNumero})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
            </button>
            <button type="button" class="action-btn delete" title="Excluir Projeto" onclick="confirmarExclusaoProjeto(${p.projNumero}, '${p.projNome}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tabelaProjBody.appendChild(tr);
    });
  }

  inputBuscaProj.addEventListener('input', renderizarTabelaProjetos);

  function popularSelectDepartamentosProjeto() {
    const deps = empresaRepo.listarDepartamentos();
    projDnr.innerHTML = '<option value="">-- Selecione o Departamento --</option>';
    deps.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.dNumero;
      opt.textContent = `${d.dNumero} - ${d.dNome}`;
      projDnr.appendChild(opt);
    });
  }

  function abrirModalNovoProjeto() {
    formProjeto.reset();
    document.getElementById('modal-proj-title').textContent = 'Cadastrar Projeto';
    document.getElementById('proj-numero').removeAttribute('readonly');
    popularSelectDepartamentosProjeto();
    abrirModal(modalProjeto);
  }

  window.abrirModalEditarProjeto = (projNumero) => {
    const p = empresaRepo.buscarProjetoPorNumero(projNumero);
    if (!p) return;

    document.getElementById('modal-proj-title').textContent = `Editar Projeto #${p.projNumero}`;
    document.getElementById('proj-numero').value = p.projNumero;
    document.getElementById('proj-numero').setAttribute('readonly', 'true');
    document.getElementById('proj-nome').value = p.projNome;
    document.getElementById('proj-local').value = p.projLocal || '';

    popularSelectDepartamentosProjeto();
    projDnr.value = p.dnr || '';

    abrirModal(modalProjeto);
  };

  formProjeto.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = {
      projNumero: document.getElementById('proj-numero').value,
      projNome: document.getElementById('proj-nome').value,
      projLocal: document.getElementById('proj-local').value,
      dnr: projDnr.value
    };

    const res = empresaRepo.salvarProjeto(dados);
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalProjeto);
      carregarAbaProjetos();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.confirmarExclusaoProjeto = (projNumero, projNome) => {
    if (confirm(`Excluir o projeto "${projNome}" (#${projNumero}) do banco de dados?`)) {
      const res = empresaRepo.excluirProjeto(projNumero);
      if (res.sucesso) {
        notify.sucesso(res.mensagem);
        carregarAbaProjetos();
      } else {
        notify.erro(res.mensagem);
      }
    }
  };

  // =========================================================================
  // 13. MÓDULO 5: ALOCAÇÕES (TRABALHA_EM)
  // =========================================================================

  function carregarAbaAlocacoes() {
    carregarFiltroProjetosAlocacao();
    renderizarTabelaAlocacoes();
  }

  function carregarFiltroProjetosAlocacao() {
    const projs = empresaRepo.listarProjetos();
    const valorAtual = filtroAlocProjeto.value;

    filtroAlocProjeto.innerHTML = '<option value="Todos">Todos os Projetos</option>';
    projs.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.projNumero;
      opt.textContent = `${p.projNumero} - ${p.projNome}`;
      filtroAlocProjeto.appendChild(opt);
    });

    filtroAlocProjeto.value = valorAtual || 'Todos';
  }

  function renderizarTabelaAlocacoes() {
    const termo = inputBuscaAloc.value;
    const pNumero = filtroAlocProjeto.value;

    const lista = empresaRepo.listarAlocacoesComJoins({ termo, pNumero });
    tabelaAlocBody.innerHTML = '';

    if (lista.length === 0) {
      tabelaAlocEmpty.style.display = 'block';
      return;
    }
    tabelaAlocEmpty.style.display = 'none';

    lista.forEach(aloc => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong>${escapeHtml(aloc.funcionarioNome)}</strong>
          <div style="font-size: 0.75rem; color: var(--text-muted);">CPF: ${aloc.funcionarioCpfFormatado}</div>
        </td>
        <td><span class="pill-relational proj">${escapeHtml(aloc.projetoNome)} (#${aloc.pNumero})</span></td>
        <td>${escapeHtml(aloc.projetoLocal)}</td>
        <td><span class="pill-relational dept">${escapeHtml(aloc.departamentoNome)}</span></td>
        <td><span class="pill-relational hours">${aloc.horas} h/sem</span></td>
        <td style="text-align: right;">
          <div class="action-buttons" style="justify-content: flex-end;">
            <button type="button" class="action-btn" title="Editar Carga Horária" onclick="abrirModalEditarAlocacao('${aloc.fCpf}', ${aloc.pNumero}, ${aloc.horas})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
            </button>
            <button type="button" class="action-btn delete" title="Desalocar" onclick="confirmarDesalocacao('${aloc.fCpf}', ${aloc.pNumero}, '${aloc.funcionarioNome}', '${aloc.projetoNome}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tabelaAlocBody.appendChild(tr);
    });
  }

  inputBuscaAloc.addEventListener('input', renderizarTabelaAlocacoes);
  filtroAlocProjeto.addEventListener('change', renderizarTabelaAlocacoes);

  function popularSelectsAlocacao() {
    const funcs = empresaRepo.listarFuncionarios();
    alocFuncionario.innerHTML = '<option value="">-- Selecione o Funcionário --</option>';
    funcs.forEach(f => {
      const opt = document.createElement('option');
      opt.value = f.cpf;
      opt.textContent = `${f.getNomeCompleto()} (${f.getCpfFormatado()})`;
      alocFuncionario.appendChild(opt);
    });

    const projs = empresaRepo.listarProjetos();
    alocProjeto.innerHTML = '<option value="">-- Selecione o Projeto --</option>';
    projs.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.projNumero;
      opt.textContent = `${p.projNumero} - ${p.projNome}`;
      alocProjeto.appendChild(opt);
    });
  }

  function abrirModalNovaAlocacao() {
    formAlocacao.reset();
    document.getElementById('aloc-horas').value = '20';
    popularSelectsAlocacao();
    alocFuncionario.removeAttribute('disabled');
    alocProjeto.removeAttribute('disabled');
    abrirModal(modalAlocacao);
  }

  window.abrirModalEditarAlocacao = (fCpf, pNumero, horas) => {
    popularSelectsAlocacao();
    alocFuncionario.value = fCpf;
    alocProjeto.value = pNumero;
    document.getElementById('aloc-horas').value = horas;

    alocFuncionario.setAttribute('disabled', 'true');
    alocProjeto.setAttribute('disabled', 'true');
    abrirModal(modalAlocacao);
  };

  formAlocacao.addEventListener('submit', (e) => {
    e.preventDefault();
    const fCpf = alocFuncionario.value;
    const pNumero = alocProjeto.value;
    const horas = document.getElementById('aloc-horas').value;

    const res = empresaRepo.alocarFuncionarioEmProjeto(fCpf, pNumero, horas);
    if (res.sucesso) {
      notify.sucesso(res.mensagem);
      fecharModal(modalAlocacao);
      carregarAbaAlocacoes();
    } else {
      notify.erro(res.mensagem);
    }
  });

  window.confirmarDesalocacao = (fCpf, pNumero, funcNome, projNome) => {
    if (confirm(`Remover "${funcNome}" do projeto "${projNome}" do banco de dados?`)) {
      const res = empresaRepo.desalocarFuncionarioDeProjeto(fCpf, pNumero);
      if (res.sucesso) {
        notify.sucesso(res.mensagem);
        carregarAbaAlocacoes();
      } else {
        notify.erro(res.mensagem);
      }
    }
  };

  // =========================================================================
  // 14. AUXILIARES DE FORMATAÇÃO
  // =========================================================================

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0);
  }

  function formatarData(dataIso) {
    if (!dataIso) return '-';
    try {
      const d = new Date(dataIso);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return dataIso; }
  }

  function formatarDataSimples(dataStr) {
    if (!dataStr) return '-';
    try {
      const partes = dataStr.split('-');
      if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
      return dataStr;
    } catch (e) { return dataStr; }
  }

  // Inicialização de Sessão
  const usuarioLogado = authService.obterUsuarioLogado();
  if (usuarioLogado) {
    exibirTelaDashboard(usuarioLogado);
  } else {
    exibirTelaLogin();
  }
});
