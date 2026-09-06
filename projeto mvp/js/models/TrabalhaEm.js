/**
 * Modelo de Entidade: TrabalhaEm (Relacionamento Projeto x Funcionário)
 * Mapeamento da tabela TRABALHA_EM (F_CPF, P_Numero, Horas)
 */
class TrabalhaEm {
  /**
   * @param {Object} params
   * @param {string} params.fCpf - CPF do Funcionário (FK)
   * @param {number|string} params.pNumero - Número do Projeto (FK)
   * @param {number|string} [params.horas] - Carga horária semanal dedicada
   * @param {string} [params.dataAlocacao] - Data da alocação
   */
  constructor({ fCpf, pNumero, horas = 0, dataAlocacao } = {}) {
    this.fCpf = (fCpf || '').toString().replace(/\D/g, '').slice(0, 11);
    this.pNumero = pNumero !== undefined ? parseInt(pNumero, 10) : null;
    this.horas = horas !== undefined && horas !== '' ? parseFloat(horas) : 0;
    this.dataAlocacao = dataAlocacao || new Date().toISOString();
  }

  validar() {
    const erros = [];
    if (!this.fCpf || this.fCpf.length !== 11) {
      erros.push('Selecione um funcionário válido com CPF de 11 dígitos.');
    }
    if (!this.pNumero || isNaN(this.pNumero) || this.pNumero <= 0) {
      erros.push('Selecione um projeto válido.');
    }
    if (isNaN(this.horas) || this.horas < 0) {
      erros.push('A quantidade de horas deve ser maior ou igual a zero.');
    }
    return {
      valido: erros.length === 0,
      erros
    };
  }
}

if (typeof window !== 'undefined') window.TrabalhaEm = TrabalhaEm;
if (typeof module !== 'undefined' && module.exports) module.exports = TrabalhaEm;
