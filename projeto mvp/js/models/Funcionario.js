/**
 * Modelo de Entidade: Funcionario
 * Mapeamento da tabela SQL:
 * CREATE TABLE FUNCIONARIO (
 *   CPF VARCHAR(11) NOT NULL,
 *   PNome VARCHAR(50) NOT NULL,
 *   SNome VARCHAR(50) NOT NULL,
 *   DataNasc DATE NULL,
 *   Salario DECIMAL(10, 2) NULL,
 *   DNR INT NULL,
 *   Supervisor_CPF VARCHAR(11) NULL
 * );
 */
class Funcionario {
  /**
   * @param {Object} params
   * @param {string} params.cpf - CPF com ou sem máscara
   * @param {string} params.pNome - Primeiro Nome
   * @param {string} params.sNome - Sobrenome
   * @param {string} [params.dataNasc] - Data de Nascimento (YYYY-MM-DD)
   * @param {number|string} [params.salario] - Salário Decimal
   * @param {number|string} [params.dnr] - Número do Departamento (FK)
   * @param {string} [params.supervisorCpf] - CPF do Supervisor (FK)
   */
  constructor({ cpf, pNome, sNome, dataNasc, salario, dnr, supervisorCpf } = {}) {
    this.cpf = this.limparCpf(cpf || '');
    this.pNome = (pNome || '').trim();
    this.sNome = (sNome || '').trim();
    this.dataNasc = dataNasc || '';
    this.salario = salario !== undefined && salario !== '' ? parseFloat(salario) : null;
    this.dnr = dnr !== undefined && dnr !== '' ? parseInt(dnr, 10) : null;
    this.supervisorCpf = supervisorCpf ? this.limparCpf(supervisorCpf) : null;
  }

  limparCpf(cpf) {
    return (cpf || '').toString().replace(/\D/g, '').slice(0, 11);
  }

  /**
   * Retorna o CPF formatado 000.000.000-00
   */
  getCpfFormatado() {
    if (!this.cpf || this.cpf.length !== 11) return this.cpf;
    return this.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Retorna o Nome Completo
   */
  getNomeCompleto() {
    return `${this.pNome} ${this.sNome}`.trim();
  }

  /**
   * Validação dos campos obrigatórios
   * @returns {{valido: boolean, erros: string[]}}
   */
  validar() {
    const erros = [];

    if (!this.cpf || this.cpf.length !== 11) {
      erros.push('O CPF deve conter exatamente 11 dígitos.');
    }

    if (!this.pNome || this.pNome.length < 2) {
      erros.push('O primeiro nome (PNome) é obrigatório.');
    }

    if (!this.sNome || this.sNome.length < 2) {
      erros.push('O sobrenome (SNome) é obrigatório.');
    }

    if (this.salario !== null && (isNaN(this.salario) || this.salario < 0)) {
      erros.push('O salário deve ser um número válido positivo.');
    }

    return {
      valido: erros.length === 0,
      erros
    };
  }
}

if (typeof window !== 'undefined') window.Funcionario = Funcionario;
if (typeof module !== 'undefined' && module.exports) module.exports = Funcionario;
