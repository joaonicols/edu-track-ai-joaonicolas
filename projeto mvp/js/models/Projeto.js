/**
 * Modelo de Entidade: Projeto
 * Mapeamento da tabela PROJETO (ProjNumero, ProjNome, ProjLocal, DNR)
 */
class Projeto {
  /**
   * @param {Object} params
   * @param {number|string} params.projNumero - Código único do projeto (PK)
   * @param {string} params.projNome - Nome do projeto
   * @param {string} [params.projLocal] - Localidade do projeto
   * @param {number|string} [params.dnr] - Departamento responsável (FK DEPARTAMENTO.DNumero)
   */
  constructor({ projNumero, projNome, projLocal, dnr } = {}) {
    this.projNumero = projNumero !== undefined ? parseInt(projNumero, 10) : null;
    this.projNome = (projNome || '').trim();
    this.projLocal = (projLocal || '').trim();
    this.dnr = dnr !== undefined && dnr !== '' ? parseInt(dnr, 10) : null;
  }

  validar() {
    const erros = [];
    if (!this.projNumero || isNaN(this.projNumero) || this.projNumero <= 0) {
      erros.push('O número do projeto (ProjNumero) deve ser um inteiro positivo.');
    }
    if (!this.projNome || this.projNome.length < 2) {
      erros.push('O nome do projeto (ProjNome) é obrigatório.');
    }
    return {
      valido: erros.length === 0,
      erros
    };
  }
}

if (typeof window !== 'undefined') window.Projeto = Projeto;
if (typeof module !== 'undefined' && module.exports) module.exports = Projeto;
