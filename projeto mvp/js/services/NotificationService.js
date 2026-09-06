/**
 * Serviço de Notificações Visuais (Toast Notifications)
 * Exibe alertas elegantes na tela sem travar a interface
 */
class NotificationService {
  constructor() {
    this.container = null;
    this._criarContainer();
  }

  _criarContainer() {
    if (typeof document === 'undefined') return;
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    this.container = container;
  }

  /**
   * Exibe uma notificação toast
   * @param {string} mensagem - Texto da mensagem
   * @param {'sucesso'|'erro'|'info'|'aviso'} [tipo='info']
   * @param {number} [duracao=4000] - Tempo em milissegundos
   */
  mostrar(mensagem, tipo = 'info', duracao = 4000) {
    if (!this.container) this._criarContainer();

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${tipo}`;

    const icones = {
      sucesso: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      erro: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      aviso: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };

    toast.innerHTML = `
      <div class="toast-icon">${icones[tipo] || icones.info}</div>
      <div class="toast-content">${mensagem}</div>
      <button class="toast-close" aria-label="Fechar">&times;</button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    const fechar = () => {
      toast.classList.add('toast-hiding');
      setTimeout(() => toast.remove(), 300);
    };

    closeBtn.addEventListener('click', fechar);
    this.container.appendChild(toast);

    setTimeout(fechar, duracao);
  }

  sucesso(msg, duracao) { this.mostrar(msg, 'sucesso', duracao); }
  erro(msg, duracao) { this.mostrar(msg, 'erro', duracao); }
  aviso(msg, duracao) { this.mostrar(msg, 'aviso', duracao); }
  info(msg, duracao) { this.mostrar(msg, 'info', duracao); }
}

if (typeof window !== 'undefined') {
  window.NotificationService = NotificationService;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NotificationService;
}
