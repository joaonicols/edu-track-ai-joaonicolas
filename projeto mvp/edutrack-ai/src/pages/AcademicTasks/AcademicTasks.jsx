import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { Modal } from '../../components/Modal/Modal';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { Loading } from '../../components/Loading/Loading';
import { EmptyState } from '../../components/EmptyState/EmptyState';

export function AcademicTasks() {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Filtros
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Estados de Modal (Criar / Editar)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subject_id: '',
    description: '',
    due_date: '',
    status: 'pending'
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Estados de Modal (Exclusão)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError('');
      const [tasksRes, subjectsRes] = await Promise.all([
        api.tasks.getAll({ subject_id: selectedSubject, status: selectedStatus }),
        api.subjects.getAll()
      ]);

      if (tasksRes.success) setTasks(tasksRes.data || []);
      if (subjectsRes.success) setSubjects(subjectsRes.data || []);
    } catch (err) {
      setError(err.message || 'Falha ao carregar tarefas e disciplinas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [selectedSubject, selectedStatus]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      subject_id: subjects.length > 0 ? subjects[0].id : '',
      description: '',
      due_date: new Date().toISOString().substring(0, 10),
      status: 'pending'
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      subject_id: task.subject_id || '',
      description: task.description || '',
      due_date: task.due_date ? String(task.due_date).substring(0, 10) : '',
      status: task.status || 'pending'
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'O título da tarefa é obrigatório.';
    }
    if (!formData.subject_id) {
      errors.subject_id = 'A seleção da disciplina é obrigatória.';
    }
    if (!formData.due_date) {
      errors.due_date = 'A data prevista de entrega é obrigatória.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      if (editingTask) {
        await api.tasks.update(editingTask.id, formData);
        setSuccessMessage('Tarefa atualizada com sucesso!');
      } else {
        await api.tasks.create(formData);
        setSuccessMessage('Tarefa cadastrada com sucesso!');
      }
      setIsFormModalOpen(false);
      await loadInitialData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setFormErrors({ submit: err.message || 'Erro ao salvar tarefa.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await api.tasks.update(taskId, { status: nextStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
      );
      setSuccessMessage('Status da tarefa atualizado!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Erro ao atualizar status da tarefa: ' + err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    try {
      setDeleting(true);
      await api.tasks.delete(taskToDelete.id);
      setIsDeleteModalOpen(false);
      setSuccessMessage('Tarefa excluída com sucesso!');
      await loadInitialData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setError(err.message || 'Erro ao excluir tarefa.');
    } finally {
      setDeleting(false);
      setTaskToDelete(null);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div className="page-heading">
          <h2>Tarefas Acadêmicas</h2>
          <p>Cadastre trabalhos, atividades, relatórios e controle prazos de entrega.</p>
        </div>
        <div>
          <Button 
            variant="primary" 
            onClick={openCreateModal}
            disabled={subjects.length === 0}
            title={subjects.length === 0 ? 'Cadastre uma disciplina primeiro' : ''}
          >
            + Nova Tarefa
          </Button>
        </div>
      </div>

      {subjects.length === 0 && !loading && (
        <div className="alert alert-danger">
          <span>⚠️</span> É necessário cadastrar pelo menos uma <strong>disciplina</strong> antes de adicionar tarefas.
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="alert">
          <span>✅</span> {successMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Barra de Filtros (Seção 22) */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ minWidth: '220px', flex: 1 }}>
          <select
            className="form-control"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Todas as Disciplinas</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: '180px' }}>
          <select
            className="form-control"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">Todos os Status</option>
            <option value="pending">⏳ Pendente</option>
            <option value="in_progress">⚡ Em andamento</option>
            <option value="completed">✅ Concluída</option>
          </select>
        </div>

        {(selectedSubject || selectedStatus) && (
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedSubject('');
              setSelectedStatus('');
            }}
          >
            Limpar Filtros
          </Button>
        )}
      </div>

      {loading ? (
        <Loading message="Carregando tarefas acadêmicas..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="📝"
          title={selectedSubject || selectedStatus ? 'Nenhuma tarefa encontrada com os filtros selecionados' : 'Você não possui tarefas cadastradas'}
          message={selectedSubject || selectedStatus ? 'Experimente limpar os filtros acima.' : 'Crie sua primeira tarefa e vincule-a a uma disciplina para monitorar seus prazos.'}
          actionText={subjects.length > 0 && !selectedSubject && !selectedStatus ? 'Adicionar Tarefa' : ''}
          onAction={openCreateModal}
        />
      ) : (
        <div>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={openEditModal}
              onDelete={openDeleteModal}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Modal de Criação / Edição de Tarefa (Seção 23 e 24) */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingTask ? 'Editar Tarefa Acadêmica' : 'Nova Tarefa Acadêmica'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormModalOpen(false)} disabled={submitting}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleFormSubmit} disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar Tarefa'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit}>
          {formErrors.submit && (
            <div className="alert alert-danger" style={{ marginBottom: '16px' }}>
              {formErrors.submit}
            </div>
          )}

          <Input
            label="Título da Tarefa"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Ex: Trabalho de Normalização de BD"
            required
            error={formErrors.title}
          />

          <div className="form-group">
            <label className="form-label">
              Disciplina Vinculada <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <select
              className="form-control"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
              required
            >
              <option value="">Selecione uma disciplina...</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {formErrors.subject_id && <span className="form-error">{formErrors.subject_id}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Descrição / Observações</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Instruções da atividade, links ou tópicos a cobrir..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Data de Entrega (Prazo)"
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              required
              error={formErrors.due_date}
            />

            <div className="form-group">
              <label className="form-label">Status Inicial</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="pending">⏳ Pendente</option>
                <option value="in_progress">⚡ Em andamento</option>
                <option value="completed">✅ Concluída</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão (Seção 25) */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Excluir Tarefa"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Sim, Excluir'}
            </Button>
          </>
        }
      >
        <div style={{ padding: '8px 0' }}>
          <p style={{ fontSize: '15px', color: 'var(--text-main)', marginBottom: '12px' }}>
            Tem certeza que deseja excluir a tarefa <strong>"{taskToDelete?.title}"</strong>?
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Esta ação removerá o registro e atualizará os cálculos de progresso da disciplina e do Dashboard.
          </p>
        </div>
      </Modal>
    </div>
  );
}
