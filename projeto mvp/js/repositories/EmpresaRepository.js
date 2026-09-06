/**
 * Repositório Central Corporativo: EmpresaRepository
 * Suporta persistência híbrida: Banco de Dados SQL Server (via ApiClient) e LocalStorage (Fallback)
 */
class EmpresaRepository {
  /**
   * @param {string} [storagePrefix]
   * @param {ApiClient} [apiClient]
   */
  constructor(storagePrefix = 'mvp_empresa_', apiClient = null) {
    this.keyFuncionarios = storagePrefix + 'funcionarios';
    this.keyDepartamentos = storagePrefix + 'departamentos';
    this.keyProjetos = storagePrefix + 'projetos';
    this.keyTrabalhaEm = storagePrefix + 'trabalha_em';
    this.apiClient = apiClient;

    this._inicializarSeeds();
  }

  setApiClient(apiClient) {
    this.apiClient = apiClient;
  }

  // =========================================================================
  // CARGA INICIAL DE DADOS (SEEDS RELACIONAIS)
  // =========================================================================
  _inicializarSeeds() {
    // 1. Departamentos
    if (!this._obterStorage(this.keyDepartamentos).length) {
      const deps = [
        new Departamento({ dNumero: 1, dNome: 'Matriz / Diretoria', gerenteCpf: '88866555576', dataInicioGerente: '2020-06-19' }),
        new Departamento({ dNumero: 4, dNome: 'Administração & RH', gerenteCpf: '98765432168', dataInicioGerente: '2021-01-01' }),
        new Departamento({ dNumero: 5, dNome: 'Pesquisa & Desenvolvimento', gerenteCpf: '33344555587', dataInicioGerente: '2022-05-22' })
      ];
      this._salvarStorage(this.keyDepartamentos, deps);
    }

    // 2. Funcionários
    if (!this._obterStorage(this.keyFuncionarios).length) {
      const funcs = [
        new Funcionario({ cpf: '88866555576', pNome: 'Jorge', sNome: 'Brito', dataNasc: '1957-11-10', salario: 55000.00, dnr: 1, supervisorCpf: null }),
        new Funcionario({ cpf: '33344555587', pNome: 'Fernando', sNome: 'Wong', dataNasc: '1975-12-08', salario: 40000.00, dnr: 5, supervisorCpf: '88866555576' }),
        new Funcionario({ cpf: '99988777767', pNome: 'Alice', sNome: 'Zelaya', dataNasc: '1988-07-19', salario: 25000.00, dnr: 4, supervisorCpf: '88866555576' }),
        new Funcionario({ cpf: '98765432168', pNome: 'Jennifer', sNome: 'Souza', dataNasc: '1961-06-20', salario: 43000.00, dnr: 4, supervisorCpf: '88866555576' }),
        new Funcionario({ cpf: '66688444476', pNome: 'Ronaldo', sNome: 'Lima', dataNasc: '1982-09-15', salario: 38000.00, dnr: 5, supervisorCpf: '33344555587' })
      ];
      this._salvarStorage(this.keyFuncionarios, funcs);
    }

    // 3. Projetos
    if (!this._obterStorage(this.keyProjetos).length) {
      const projs = [
        new Projeto({ projNumero: 1, projNome: 'ProdutoX', projLocal: 'Santo André', dnr: 5 }),
        new Projeto({ projNumero: 2, projNome: 'ProdutoY', projLocal: 'Itu', dnr: 5 }),
        new Projeto({ projNumero: 3, projNome: 'ProdutoZ', projLocal: 'São Paulo', dnr: 5 }),
        new Projeto({ projNumero: 10, projNome: 'Informatização', projLocal: 'Mauá', dnr: 4 }),
        new Projeto({ projNumero: 20, projNome: 'Reorganização', projLocal: 'São Paulo', dnr: 1 })
      ];
      this._salvarStorage(this.keyProjetos, projs);
    }

    // 4. TrabalhaEm (Relacionamento Projeto x Funcionário)
    if (!this._obterStorage(this.keyTrabalhaEm).length) {
      const alocacoes = [
        new TrabalhaEm({ fCpf: '33344555587', pNumero: 1, horas: 20.0 }),
        new TrabalhaEm({ fCpf: '33344555587', pNumero: 2, horas: 20.0 }),
        new TrabalhaEm({ fCpf: '66688444476', pNumero: 3, horas: 40.0 }),
        new TrabalhaEm({ fCpf: '99988777767', pNumero: 10, horas: 10.0 }),
        new TrabalhaEm({ fCpf: '98765432168', pNumero: 20, horas: 15.0 })
      ];
      this._salvarStorage(this.keyTrabalhaEm, alocacoes);
    }
  }

  _obterStorage(chave) {
    try {
      const json = localStorage.getItem(chave);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      return [];
    }
  }

  _salvarStorage(chave, dados) {
    try {
      localStorage.setItem(chave, JSON.stringify(dados));
    } catch (e) {
      console.error(`Erro ao salvar ${chave}:`, e);
    }
  }

  // =========================================================================
  // MÓDULO 1: DEPARTAMENTO
  // =========================================================================

  salvarDepartamento(dados) {
    const dep = dados instanceof Departamento ? dados : new Departamento(dados);
    const validacao = dep.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    // Tentar persistência no SQL Server via API se disponível
    if (this.apiClient && this.apiClient.statusConexao.conectado) {
      this.apiClient.salvarDepartamento(dep);
    }

    const lista = this._obterStorage(this.keyDepartamentos);
    const index = lista.findIndex(d => d.dNumero === dep.dNumero);

    if (index >= 0) {
      lista[index] = dep;
      this._salvarStorage(this.keyDepartamentos, lista);
      return { sucesso: true, mensagem: `Departamento "${dep.dNome}" atualizado com sucesso!` };
    } else {
      lista.push(dep);
      this._salvarStorage(this.keyDepartamentos, lista);
      return { sucesso: true, mensagem: `Departamento "${dep.dNome}" cadastrado com sucesso!` };
    }
  }

  listarDepartamentos() {
    return this._obterStorage(this.keyDepartamentos).map(d => new Departamento(d));
  }

  buscarDepartamentoPorNumero(dNumero) {
    const num = parseInt(dNumero, 10);
    const dep = this._obterStorage(this.keyDepartamentos).find(d => d.dNumero === num);
    return dep ? new Departamento(dep) : null;
  }

  excluirDepartamento(dNumero) {
    const num = parseInt(dNumero, 10);

    const funcsVinculados = this.listarFuncionarios().filter(f => f.dnr === num);
    if (funcsVinculados.length > 0) {
      return { sucesso: false, mensagem: `Não é possível excluir: existem ${funcsVinculados.length} funcionário(s) vinculados a este departamento.` };
    }

    const projsVinculados = this.listarProjetos().filter(p => p.dnr === num);
    if (projsVinculados.length > 0) {
      return { sucesso: false, mensagem: `Não é possível excluir: existem ${projsVinculados.length} projeto(s) vinculados a este departamento.` };
    }

    const lista = this._obterStorage(this.keyDepartamentos);
    const novaLista = lista.filter(d => d.dNumero !== num);
    this._salvarStorage(this.keyDepartamentos, novaLista);
    return { sucesso: true, mensagem: 'Departamento removido com sucesso.' };
  }

  // =========================================================================
  // MÓDULO 2: FUNCIONÁRIO (CREATE TABLE FUNCIONARIO)
  // =========================================================================

  salvarFuncionario(dados) {
    const func = dados instanceof Funcionario ? dados : new Funcionario(dados);
    const validacao = func.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    if (func.dnr) {
      const dep = this.buscarDepartamentoPorNumero(func.dnr);
      if (!dep) return { sucesso: false, mensagem: `Departamento com código ${func.dnr} não encontrado.` };
    }

    if (func.supervisorCpf) {
      if (func.supervisorCpf === func.cpf) {
        return { sucesso: false, mensagem: 'Um funcionário não pode ser seu próprio supervisor.' };
      }
      const supervisor = this.buscarFuncionarioPorCpf(func.supervisorCpf);
      if (!supervisor) return { sucesso: false, mensagem: `Supervisor com CPF ${func.supervisorCpf} não encontrado.` };
    }

    // Tentar persistência no SQL Server via API se disponível
    if (this.apiClient && this.apiClient.statusConexao.conectado) {
      this.apiClient.salvarFuncionario(func);
    }

    const lista = this._obterStorage(this.keyFuncionarios);
    const index = lista.findIndex(f => f.cpf === func.cpf);

    if (index >= 0) {
      lista[index] = func;
      this._salvarStorage(this.keyFuncionarios, lista);
      return { sucesso: true, funcionario: func, mensagem: `Funcionário(a) ${func.getNomeCompleto()} atualizado no banco de dados!` };
    } else {
      lista.push(func);
      this._salvarStorage(this.keyFuncionarios, lista);
      return { sucesso: true, funcionario: func, mensagem: `Funcionário(a) ${func.getNomeCompleto()} cadastrado no banco de dados!` };
    }
  }

  listarFuncionarios(filtros = {}) {
    let lista = this._obterStorage(this.keyFuncionarios).map(f => new Funcionario(f));

    if (filtros.dnr && filtros.dnr !== 'Todos') {
      const dnrNum = parseInt(filtros.dnr, 10);
      lista = lista.filter(f => f.dnr === dnrNum);
    }

    if (filtros.termo) {
      const termo = filtros.termo.toLowerCase().trim();
      lista = lista.filter(f => 
        f.getNomeCompleto().toLowerCase().includes(termo) ||
        f.cpf.includes(termo)
      );
    }

    return lista;
  }

  buscarFuncionarioPorCpf(cpf) {
    if (!cpf) return null;
    const cpfLimpo = cpf.toString().replace(/\D/g, '');
    const func = this._obterStorage(this.keyFuncionarios).find(f => f.cpf === cpfLimpo);
    return func ? new Funcionario(func) : null;
  }

  excluirFuncionario(cpf) {
    const cpfLimpo = cpf.toString().replace(/\D/g, '');

    const subordinados = this.listarFuncionarios().filter(f => f.supervisorCpf === cpfLimpo);
    if (subordinados.length > 0) {
      return { sucesso: false, mensagem: `Não é possível excluir: este funcionário é supervisor de ${subordinados.length} outro(s) funcionário(s).` };
    }

    const gerencia = this.listarDepartamentos().filter(d => d.gerenteCpf === cpfLimpo);
    if (gerencia.length > 0) {
      return { sucesso: false, mensagem: `Não é possível excluir: este funcionário é gerente do departamento "${gerencia[0].dNome}".` };
    }

    if (this.apiClient && this.apiClient.statusConexao.conectado) {
      this.apiClient.excluirFuncionario(cpfLimpo);
    }

    const alocacoes = this._obterStorage(this.keyTrabalhaEm).filter(t => t.fCpf !== cpfLimpo);
    this._salvarStorage(this.keyTrabalhaEm, alocacoes);

    const lista = this._obterStorage(this.keyFuncionarios);
    const novaLista = lista.filter(f => f.cpf !== cpfLimpo);
    this._salvarStorage(this.keyFuncionarios, novaLista);

    return { sucesso: true, mensagem: 'Funcionário removido com sucesso.' };
  }

  obterFuncionariosComJoins(filtros = {}) {
    const funcs = this.listarFuncionarios(filtros);
    const deps = this.listarDepartamentos();
    const todosFuncs = this.listarFuncionarios();

    return funcs.map(f => {
      const dep = deps.find(d => d.dNumero === f.dnr);
      const supervisor = f.supervisorCpf ? todosFuncs.find(sup => sup.cpf === f.supervisorCpf) : null;
      return {
        ...f,
        departamentoNome: dep ? dep.dNome : 'Não atribuído',
        supervisorNome: supervisor ? supervisor.getNomeCompleto() : 'Nenhum'
      };
    });
  }

  // =========================================================================
  // MÓDULO 3: PROJETO
  // =========================================================================

  salvarProjeto(dados) {
    const proj = dados instanceof Projeto ? dados : new Projeto(dados);
    const validacao = proj.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    if (proj.dnr) {
      const dep = this.buscarDepartamentoPorNumero(proj.dnr);
      if (!dep) return { sucesso: false, mensagem: `Departamento com código ${proj.dnr} não existe.` };
    }

    if (this.apiClient && this.apiClient.statusConexao.conectado) {
      this.apiClient.salvarProjeto(proj);
    }

    const lista = this._obterStorage(this.keyProjetos);
    const index = lista.findIndex(p => p.projNumero === proj.projNumero);

    if (index >= 0) {
      lista[index] = proj;
      this._salvarStorage(this.keyProjetos, lista);
      return { sucesso: true, mensagem: `Projeto "${proj.projNome}" atualizado com sucesso!` };
    } else {
      lista.push(proj);
      this._salvarStorage(this.keyProjetos, lista);
      return { sucesso: true, mensagem: `Projeto "${proj.projNome}" cadastrado com sucesso!` };
    }
  }

  listarProjetos(filtros = {}) {
    let lista = this._obterStorage(this.keyProjetos).map(p => new Projeto(p));

    if (filtros.dnr && filtros.dnr !== 'Todos') {
      const dnrNum = parseInt(filtros.dnr, 10);
      lista = lista.filter(p => p.dnr === dnrNum);
    }

    if (filtros.termo) {
      const termo = filtros.termo.toLowerCase().trim();
      lista = lista.filter(p => 
        p.projNome.toLowerCase().includes(termo) ||
        (p.projLocal && p.projLocal.toLowerCase().includes(termo))
      );
    }

    return lista;
  }

  buscarProjetoPorNumero(projNumero) {
    const num = parseInt(projNumero, 10);
    const proj = this._obterStorage(this.keyProjetos).find(p => p.projNumero === num);
    return proj ? new Projeto(proj) : null;
  }

  excluirProjeto(projNumero) {
    const num = parseInt(projNumero, 10);

    const alocacoes = this._obterStorage(this.keyTrabalhaEm).filter(t => t.pNumero !== num);
    this._salvarStorage(this.keyTrabalhaEm, alocacoes);

    const lista = this._obterStorage(this.keyProjetos);
    const novaLista = lista.filter(p => p.projNumero !== num);
    this._salvarStorage(this.keyProjetos, novaLista);

    return { sucesso: true, mensagem: 'Projeto e suas alocações removidos com sucesso.' };
  }

  obterProjetosComJoins(filtros = {}) {
    const projs = this.listarProjetos(filtros);
    const deps = this.listarDepartamentos();
    const alocacoes = this._obterStorage(this.keyTrabalhaEm);

    return projs.map(p => {
      const dep = deps.find(d => d.dNumero === p.dnr);
      const alocacoesProj = alocacoes.filter(a => a.pNumero === p.projNumero);
      const totalHoras = alocacoesProj.reduce((acc, curr) => acc + (parseFloat(curr.horas) || 0), 0);
      const totalFuncionarios = alocacoesProj.length;

      return {
        ...p,
        departamentoNome: dep ? dep.dNome : 'Não atribuído',
        totalHoras,
        totalFuncionarios
      };
    });
  }

  // =========================================================================
  // MÓDULO 4: RELACIONAMENTO PROJETO X FUNCIONÁRIO (TRABALHA_EM)
  // =========================================================================

  alocarFuncionarioEmProjeto(fCpf, pNumero, horas) {
    const trabalhaEm = new TrabalhaEm({ fCpf, pNumero, horas });
    const validacao = trabalhaEm.validar();
    if (!validacao.valido) {
      return { sucesso: false, mensagem: validacao.erros.join(' ') };
    }

    const func = this.buscarFuncionarioPorCpf(trabalhaEm.fCpf);
    if (!func) return { sucesso: false, mensagem: 'Funcionário não encontrado.' };

    const proj = this.buscarProjetoPorNumero(trabalhaEm.pNumero);
    if (!proj) return { sucesso: false, mensagem: 'Projeto não encontrado.' };

    if (this.apiClient && this.apiClient.statusConexao.conectado) {
      this.apiClient.salvarAlocacao(trabalhaEm.fCpf, trabalhaEm.pNumero, trabalhaEm.horas);
    }

    const lista = this._obterStorage(this.keyTrabalhaEm);
    const index = lista.findIndex(t => t.fCpf === trabalhaEm.fCpf && t.pNumero === trabalhaEm.pNumero);

    if (index >= 0) {
      lista[index].horas = trabalhaEm.horas;
      this._salvarStorage(this.keyTrabalhaEm, lista);
      return { sucesso: true, mensagem: `Horas de ${func.getNomeCompleto()} no projeto "${proj.projNome}" atualizadas para ${trabalhaEm.horas}h!` };
    } else {
      lista.push(trabalhaEm);
      this._salvarStorage(this.keyTrabalhaEm, lista);
      return { sucesso: true, mensagem: `${func.getNomeCompleto()} alocado(a) ao projeto "${proj.projNome}" com ${trabalhaEm.horas}h semanais!` };
    }
  }

  desalocarFuncionarioDeProjeto(fCpf, pNumero) {
    const cpfLimpo = (fCpf || '').toString().replace(/\D/g, '');
    const num = parseInt(pNumero, 10);

    const lista = this._obterStorage(this.keyTrabalhaEm);
    const novaLista = lista.filter(t => !(t.fCpf === cpfLimpo && t.pNumero === num));

    if (lista.length === novaLista.length) {
      return { sucesso: false, mensagem: 'Alocação não encontrada.' };
    }

    this._salvarStorage(this.keyTrabalhaEm, novaLista);
    return { sucesso: true, mensagem: 'Funcionário desvinculado do projeto com sucesso.' };
  }

  listarAlocacoesComJoins(filtros = {}) {
    const lista = this._obterStorage(this.keyTrabalhaEm);
    const funcs = this.listarFuncionarios();
    const projs = this.listarProjetos();
    const deps = this.listarDepartamentos();

    let resultado = lista.map(aloc => {
      const func = funcs.find(f => f.cpf === aloc.fCpf);
      const proj = projs.find(p => p.projNumero === aloc.pNumero);
      const dep = proj ? deps.find(d => d.dNumero === proj.dnr) : null;

      return {
        fCpf: aloc.fCpf,
        pNumero: aloc.pNumero,
        horas: aloc.horas,
        funcionarioNome: func ? func.getNomeCompleto() : `CPF ${aloc.fCpf}`,
        funcionarioCpfFormatado: func ? func.getCpfFormatado() : aloc.fCpf,
        projetoNome: proj ? proj.projNome : `Projeto #${aloc.pNumero}`,
        projetoLocal: proj ? proj.projLocal : '-',
        departamentoNome: dep ? dep.dNome : '-'
      };
    });

    if (filtros.pNumero && filtros.pNumero !== 'Todos') {
      const pNum = parseInt(filtros.pNumero, 10);
      resultado = resultado.filter(r => r.pNumero === pNum);
    }

    if (filtros.termo) {
      const termo = filtros.termo.toLowerCase().trim();
      resultado = resultado.filter(r => 
        r.funcionarioNome.toLowerCase().includes(termo) ||
        r.projetoNome.toLowerCase().includes(termo) ||
        r.fCpf.includes(termo)
      );
    }

    return resultado;
  }
}

if (typeof window !== 'undefined') window.EmpresaRepository = EmpresaRepository;
if (typeof module !== 'undefined' && module.exports) module.exports = EmpresaRepository;
