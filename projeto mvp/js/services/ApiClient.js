/**
 * Cliente de Conexão com API e Banco de Dados: ApiClient
 * Gerencia a comunicação com o servidor backend e o Microsoft SQL Server.
 */
class ApiClient {
  constructor(baseUrl = '') {
    // Se aberto direto via arquivo (file://), tenta acessar localhost:3000
    this.baseUrl = (window.location.protocol === 'file:') ? 'http://localhost:3000' : baseUrl;
    this.statusConexao = {
      conectado: false,
      banco: 'Local (Offline)',
      detalhes: 'Verificando...'
    };
  }

  /**
   * Testa a conectividade com o banco de dados SQL Server
   * @returns {Promise<{conectado: boolean, banco: string, detalhes: string}>}
   */
  async verificarConexaoBanco() {
    try {
      const response = await fetch(`${this.baseUrl}/api/status`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.conectado) {
          this.statusConexao = {
            conectado: true,
            banco: `${data.banco} (${data.instancia})`,
            database: data.database,
            versao: data.versao,
            detalhes: `Conectado ao banco de dados ${data.database}`
          };
          return this.statusConexao;
        }
      }
    } catch (e) {
      // Servidor ou SQL Server não respondendo
    }

    this.statusConexao = {
      conectado: false,
      banco: 'Armazenamento Local (Offline)',
      detalhes: 'Servidor API/SQL Server offline. Operando em modo de contingência local.'
    };
    return this.statusConexao;
  }

  /**
   * Autenticação via Banco de Dados
   */
  async login(login, senha) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, senha })
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /**
   * Funcionários
   */
  async listarFuncionarios() {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/funcionarios`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  async salvarFuncionario(dados) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/funcionarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async excluirFuncionario(cpf) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/funcionarios/${cpf}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /**
   * Departamentos
   */
  async listarDepartamentos() {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/departamentos`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  async salvarDepartamento(dados) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/departamentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /**
   * Projetos
   */
  async listarProjetos() {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/projetos`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  async salvarProjeto(dados) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/projetos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /**
   * Alocações (TrabalhaEm)
   */
  async listarAlocacoes() {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/alocacoes`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  async salvarAlocacao(fCpf, pNumero, horas) {
    if (!this.statusConexao.conectado) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/alocacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fCpf, pNumero, horas })
      });
      return await res.json();
    } catch (e) {
      return null;
    }
  }
}

if (typeof window !== 'undefined') window.ApiClient = ApiClient;
if (typeof module !== 'undefined' && module.exports) module.exports = ApiClient;
