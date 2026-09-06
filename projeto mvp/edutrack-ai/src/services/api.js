/**
 * EduTrack AI — Camada Centralizada de Serviços de API
 * Conecta-se à API REST do SQL Server (http://localhost:3000)
 * Inclui Fallback Mock transparente para persistência local caso a API esteja offline.
 */

const API_BASE_URL = typeof process !== 'undefined' && process.env?.VITE_API_URL 
  ? process.env.VITE_API_URL 
  : 'http://localhost:3000';

function getAuthHeader() {
  const token = localStorage.getItem('edutrack_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Fallback Mock Storage para demonstração offline de alta fidelidade
const MOCK_DB_KEY = 'edutrack_mock_db';

function getMockDb() {
  const existing = localStorage.getItem(MOCK_DB_KEY);
  if (existing) {
    try {
      return JSON.parse(existing);
    } catch {}
  }
  // Dados iniciais espelhando o seed do SQL Server
  const initial = {
    users: [
      {
        id: 'usr-demo-01',
        name: 'Lucas Silva (Estudante)',
        email: 'estudante@edutrack.ai',
        password_hash: '123456'
      }
    ],
    subjects: [
      {
        id: 'sub-01',
        user_id: 'usr-demo-01',
        name: 'Banco de Dados',
        professor: 'Prof. Carlos Alberto',
        workload: 60,
        description: 'Modelagem relacional e SQL Server',
        start_date: '2026-08-01',
        end_date: '2026-12-15'
      },
      {
        id: 'sub-02',
        user_id: 'usr-demo-01',
        name: 'Programação Web',
        professor: 'Profa. Mariana Costa',
        workload: 80,
        description: 'Desenvolvimento Frontend com React e CSS',
        start_date: '2026-08-01',
        end_date: '2026-12-15'
      },
      {
        id: 'sub-03',
        user_id: 'usr-demo-01',
        name: 'Inteligência Artificial',
        professor: 'Prof. Roberto Mendes',
        workload: 60,
        description: 'Algoritmos e processamento de dados em Python',
        start_date: '2026-08-01',
        end_date: '2026-12-15'
      },
      {
        id: 'sub-04',
        user_id: 'usr-demo-01',
        name: 'Matemática Discreta',
        professor: 'Profa. Fernanda Lima',
        workload: 40,
        description: 'Lógica proposicional e teoria dos conjuntos',
        start_date: '2026-08-01',
        end_date: '2026-12-15'
      }
    ],
    tasks: [
      { id: 'tsk-01', user_id: 'usr-demo-01', subject_id: 'sub-01', title: 'Modelagem Conceitual (Diagrama ER)', description: 'Criar diagrama ER hospitalar', due_date: '2026-08-20', status: 'completed' },
      { id: 'tsk-02', user_id: 'usr-demo-01', subject_id: 'sub-01', title: 'Normalização até 3FN', description: 'Aplicar 1FN, 2FN e 3FN', due_date: '2026-08-25', status: 'completed' },
      { id: 'tsk-03', user_id: 'usr-demo-01', subject_id: 'sub-01', title: 'Criação de Scripts DDL no SQL Server', description: 'Tabelas e constraints', due_date: '2026-08-30', status: 'completed' },
      { id: 'tsk-04', user_id: 'usr-demo-01', subject_id: 'sub-01', title: 'Consultas Avançadas com JOINs', description: 'Consultas T-SQL', due_date: '2026-09-03', status: 'completed' },
      { id: 'tsk-05', user_id: 'usr-demo-01', subject_id: 'sub-01', title: 'Otimização de Índices e Procedures', description: 'Criar índices no SQL Server', due_date: '2026-09-10', status: 'in_progress' },
      { id: 'tsk-06', user_id: 'usr-demo-01', subject_id: 'sub-02', title: 'Protótipo de Telas e Wireframe', description: 'Layout desktop e mobile', due_date: '2026-08-24', status: 'completed' },
      { id: 'tsk-07', user_id: 'usr-demo-01', subject_id: 'sub-02', title: 'Componentes Básicos em React', description: 'Buttons, Cards, Inputs', due_date: '2026-08-29', status: 'completed' },
      { id: 'tsk-08', user_id: 'usr-demo-01', subject_id: 'sub-02', title: 'Roteamento e Proteção de Páginas', description: 'React Router DOM', due_date: '2026-09-04', status: 'completed' },
      { id: 'tsk-09', user_id: 'usr-demo-01', subject_id: 'sub-02', title: 'Integração com API REST do SQL Server', description: 'Conectar frontend ao backend', due_date: '2026-09-08', status: 'in_progress' },
      { id: 'tsk-10', user_id: 'usr-demo-01', subject_id: 'sub-02', title: 'Validação de Formulários', description: 'Tratar validações de inputs', due_date: '2026-09-12', status: 'pending' },
      { id: 'tsk-11', user_id: 'usr-demo-01', subject_id: 'sub-03', title: 'Implementação do Algoritmo A*', description: 'Busca em Python', due_date: '2026-09-01', status: 'completed' },
      { id: 'tsk-12', user_id: 'usr-demo-01', subject_id: 'sub-03', title: 'Classificador com Árvores de Decisão', description: 'Treinar modelo em Python', due_date: '2026-09-09', status: 'in_progress' },
      { id: 'tsk-13', user_id: 'usr-demo-01', subject_id: 'sub-03', title: 'Relatório Técnico de Redes Neurais', description: 'Documentar arquitetura', due_date: '2026-09-14', status: 'pending' }
    ]
  };
  saveMockDb(initial);
  return initial;
}

function saveMockDb(db) {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

function getCurrentMockUser() {
  const userStr = localStorage.getItem('edutrack_user');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {}
  }
  return { id: 'usr-demo-01', name: 'Lucas Silva (Estudante)', email: 'estudante@edutrack.ai' };
}

// Wrapper genérico para fetch com fallback automático
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {})
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout
    const res = await fetch(url, {
      ...options,
      headers: defaultHeaders,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Erro HTTP ${res.status}`);
    }
    return { ...data, _source: 'sql_server' };
  } catch (err) {
    // Fallback Mock caso a API não esteja online
    console.warn(`[EduTrack API] Usando Mock Storage Local (${endpoint}):`, err.message);
    return handleMockRequest(endpoint, options);
  }
}

// Manipulador do Mock Storage para garantir funcionamento 100% autônomo
function handleMockRequest(endpoint, options) {
  const db = getMockDb();
  const currentUser = getCurrentMockUser();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};

  // 1. Auth Signup
  if (endpoint === '/auth/signup' && method === 'POST') {
    const existing = db.users.find(u => u.email.toLowerCase() === body.email.toLowerCase());
    if (existing) {
      throw new Error('Este e-mail já está cadastrado no sistema.');
    }
    const newUser = {
      id: 'usr-' + Date.now(),
      name: body.name,
      email: body.email.toLowerCase(),
      password_hash: body.password
    };
    db.users.push(newUser);
    saveMockDb(db);
    const token = btoa(`${newUser.id}:::${newUser.email}:::${Date.now()}`);
    return { success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email }, token, _source: 'mock' };
  }

  // 2. Auth Login
  if (endpoint === '/auth/login' && method === 'POST') {
    const user = db.users.find(u => u.email.toLowerCase() === body.email.toLowerCase());
    if (!user || user.password_hash !== body.password) {
      throw new Error('Credenciais inválidas. Verifique seu e-mail e senha.');
    }
    const token = btoa(`${user.id}:::${user.email}:::${Date.now()}`);
    return { success: true, user: { id: user.id, name: user.name, email: user.email }, token, _source: 'mock' };
  }

  // 3. Auth Recovery
  if (endpoint === '/auth/recovery' && method === 'POST') {
    const user = db.users.find(u => u.email.toLowerCase() === body.email.toLowerCase());
    if (!user) {
      throw new Error('E-mail não encontrado no sistema.');
    }
    return { success: true, message: 'Instruções de recuperação foram enviadas.', _source: 'mock' };
  }

  // 4. Subjects GET
  if (endpoint === '/subjects' && method === 'GET') {
    const userSubjects = db.subjects.filter(s => s.user_id === currentUser.id);
    const result = userSubjects.map(s => {
      const subTasks = db.tasks.filter(t => t.subject_id === s.id);
      const total = subTasks.length;
      const completed = subTasks.filter(t => t.status === 'completed').length;
      const progress = total > 0 ? Number(((completed / total) * 100).toFixed(1)) : 0.0;
      return { ...s, total_tasks: total, completed_tasks: completed, progress };
    });
    return { success: true, data: result, _source: 'mock' };
  }

  // 5. Subjects POST
  if (endpoint === '/subjects' && method === 'POST') {
    const newSub = {
      id: 'sub-' + Date.now().toString().slice(-6),
      user_id: currentUser.id,
      name: body.name,
      professor: body.professor || '',
      workload: Number(body.workload) || 0,
      description: body.description || '',
      start_date: body.start_date || '',
      end_date: body.end_date || ''
    };
    db.subjects.push(newSub);
    saveMockDb(db);
    return { success: true, data: { ...newSub, total_tasks: 0, completed_tasks: 0, progress: 0.0 }, _source: 'mock' };
  }

  // 6. Subjects PUT
  if (endpoint.startsWith('/subjects/') && method === 'PUT') {
    const id = endpoint.replace('/subjects/', '');
    const idx = db.subjects.findIndex(s => s.id === id && s.user_id === currentUser.id);
    if (idx === -1) throw new Error('Disciplina não encontrada.');
    db.subjects[idx] = { ...db.subjects[idx], ...body };
    saveMockDb(db);
    return { success: true, message: 'Disciplina atualizada com sucesso.', _source: 'mock' };
  }

  // 7. Subjects DELETE (Cascata)
  if (endpoint.startsWith('/subjects/') && method === 'DELETE') {
    const id = endpoint.replace('/subjects/', '');
    db.subjects = db.subjects.filter(s => s.id !== id);
    db.tasks = db.tasks.filter(t => t.subject_id !== id); // Cascata
    saveMockDb(db);
    return { success: true, message: 'Disciplina excluída com sucesso.', _source: 'mock' };
  }

  // 8. Academic Tasks GET
  if (endpoint.startsWith('/academic_tasks') && method === 'GET') {
    let userTasks = db.tasks.filter(t => t.user_id === currentUser.id);
    // Filtros por query string
    if (endpoint.includes('?')) {
      const params = new URLSearchParams(endpoint.split('?')[1]);
      const subId = params.get('subject_id');
      const status = params.get('status');
      if (subId) userTasks = userTasks.filter(t => t.subject_id === subId);
      if (status) userTasks = userTasks.filter(t => t.status === status);
    }
    const result = userTasks.map(t => {
      const sub = db.subjects.find(s => s.id === t.subject_id);
      return {
        ...t,
        subject_name: sub ? sub.name : 'Disciplina'
      };
    });
    return { success: true, data: result, _source: 'mock' };
  }

  // 9. Academic Tasks POST
  if (endpoint === '/academic_tasks' && method === 'POST') {
    const newTask = {
      id: 'tsk-' + Date.now().toString().slice(-6),
      user_id: currentUser.id,
      subject_id: body.subject_id,
      title: body.title,
      description: body.description || '',
      due_date: body.due_date,
      status: body.status || 'pending'
    };
    db.tasks.push(newTask);
    saveMockDb(db);
    const sub = db.subjects.find(s => s.id === newTask.subject_id);
    return { success: true, data: { ...newTask, subject_name: sub ? sub.name : '' }, _source: 'mock' };
  }

  // 10. Academic Tasks PUT
  if (endpoint.startsWith('/academic_tasks/') && method === 'PUT') {
    const id = endpoint.replace('/academic_tasks/', '');
    const idx = db.tasks.findIndex(t => t.id === id && t.user_id === currentUser.id);
    if (idx === -1) throw new Error('Tarefa não encontrada.');
    db.tasks[idx] = { ...db.tasks[idx], ...body };
    saveMockDb(db);
    return { success: true, message: 'Tarefa atualizada com sucesso.', _source: 'mock' };
  }

  // 11. Academic Tasks DELETE
  if (endpoint.startsWith('/academic_tasks/') && method === 'DELETE') {
    const id = endpoint.replace('/academic_tasks/', '');
    db.tasks = db.tasks.filter(t => t.id !== id);
    saveMockDb(db);
    return { success: true, message: 'Tarefa excluída com sucesso.', _source: 'mock' };
  }

  // 12. Dashboard GET
  if (endpoint === '/dashboard' && method === 'GET') {
    const userSubs = db.subjects.filter(s => s.user_id === currentUser.id);
    const userTasks = db.tasks.filter(t => t.user_id === currentUser.id);

    const pending = userTasks.filter(t => t.status === 'pending').length;
    const inProgress = userTasks.filter(t => t.status === 'in_progress').length;
    const completed = userTasks.filter(t => t.status === 'completed').length;

    const subjectProgress = userSubs.map(s => {
      const sTasks = userTasks.filter(t => t.subject_id === s.id);
      const total = sTasks.length;
      const comp = sTasks.filter(t => t.status === 'completed').length;
      const progress = total > 0 ? Number(((comp / total) * 100).toFixed(1)) : 0.0;
      return { id: s.id, name: s.name, workload: s.workload, total_tasks: total, completed_tasks: comp, progress };
    });

    const upcomingTasks = userTasks
      .filter(t => t.status !== 'completed')
      .slice(0, 5)
      .map(t => {
        const sub = userSubs.find(s => s.id === t.subject_id);
        return {
          id: t.id,
          title: t.title,
          subject_name: sub ? sub.name : '',
          due_date: t.due_date,
          status: t.status
        };
      });

    return {
      success: true,
      data: {
        student_name: currentUser.name,
        summary: {
          total_subjects: userSubs.length,
          total_tasks: userTasks.length,
          pending_tasks: pending,
          in_progress_tasks: inProgress,
          completed_tasks: completed
        },
        subject_progress: subjectProgress,
        upcoming_tasks: upcomingTasks
      },
      _source: 'mock'
    };
  }

  return { success: true, data: [] };
}

// Exportações dos módulos da API
export const api = {
  auth: {
    signup: (data) => request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    recovery: (data) => request('/auth/recovery', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => request('/auth/logout', { method: 'POST' })
  },
  subjects: {
    getAll: () => request('/subjects'),
    create: (data) => request('/subjects', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/subjects/${id}`, { method: 'DELETE' })
  },
  tasks: {
    getAll: (params = {}) => {
      const q = new URLSearchParams();
      if (params.subject_id) q.set('subject_id', params.subject_id);
      if (params.status) q.set('status', params.status);
      const queryStr = q.toString() ? `?${q.toString()}` : '';
      return request(`/academic_tasks${queryStr}`);
    },
    create: (data) => request('/academic_tasks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/academic_tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/academic_tasks/${id}`, { method: 'DELETE' })
  },
  dashboard: {
    getData: () => request('/dashboard')
  }
};
