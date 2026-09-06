/**
 * Modelo de Entidade: Departamento
 * Mapeamento da tabela DEPARTAMENTO (DNumero, DNome, Gerente_CPF, DataInicioGerente)
 */
class Departamento {
  /**
   * @param {Object} params
   * @param {number|string} params.dNumero - Número identificador do departamento (PK)
   * @param {string} params.dNome - Nome do departamento
   * @param {string} [params.gerenteCpf] - CPF do funcionário gerente (FK)
   * @param {string} [params.dataInicioGerente] - Data de início na gerência (DATE)
   */
  constructor({ dNumero, dNome, gerenteCpf, dataInicioGerente } = {}) {
    this.dNumero = dNumero !== undefined ? parseInt(dNumero, 10) : null;
    this.dNome = (dNome || '').trim();
    this.gerenteCpf = gerenteCpf ? (gerenteCpf.toString().replace(/\D/g, '').slice(0, 11)) : null;
    this.dataInicioGerente = dataInicioGerente || '';
  }

  validar() {
    const erros = [];
    if (!this.dNumero || isNaN(this.dNumero) || this.dNumero <= 0) {
      erros.push('O número do departamento (DNumero) deve ser um inteiro positivo.');
    }
    if (!this.dNome || this.dNome.length < 2) {
      erros.push('O nome do departamento (DNome) é obrigatório.');
    }
    return {
      valido: erros.length === 0,
      erros
    };
  }
}

if (typeof window !== 'undefined') window.Departamento = Departamento;
if (typeof module !== 'undefined' && module.exports) module.exports = Departamento;
