import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { SubjectCard } from '../../components/SubjectCard/SubjectCard';
import { Modal } from '../../components/Modal/Modal';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { Loading } from '../../components/Loading/Loading';
import { EmptyState } from '../../components/EmptyState/EmptyState';

export function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Estados de Modal (Criação / Edição)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    professor: '',
    workload: '',
    description: '',
    start_date: '',
    end_date: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Estados de Modal (Exclusão)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.subjects.getAll();
      if (res.success && res.data) {
        setSubjects(res.data);
      } else {
        throw new Error(res.error || 'Falha ao buscar disciplinas');
      }
    } catch (err) {
      setError(err.message || 'Não foi possível carregar as disciplinas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const openCreateModal = () => {
    setEditingSubject(null);
    setFormData({
      name: '',
      professor: '',
      workload: '',
      description: '',
      start_date: '',
      end_date: ''
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name || '',
      professor: subject.professor || '',
      workload: subject.workload || '',
      description: subject.description || '',
      start_date: subject.start_date || '',
      end_date: subject.end_date || ''
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (subject) => {
    setSubjectToDelete(subject);
    setIsDeleteModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'O nome da disciplina é obrigatório.';
    }
    if (formData.workload && (isNaN(formData.workload) || Number(formData.workload) < 0)) {
      errors.workload = 'A carga horária deve ser um número positivo.';
    }
    if (formData.start_date && formData.end_date) {
      if (new Date(formData.end_date) < new Date(formData.start_date)) {
        errors.end_date = 'A data de término deve ser posterior à data de início.';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      if (editingSubject) {
        // Atualização
        await api.subjects.update(editingSubject.id, formData);
        setSuccessMessage('Disciplina atualizada com sucesso!');
      } else {
        // Criação
        await api.subjects.create(formData);
        setSuccessMessage('Disciplina cadastrada com sucesso!');
      }
      setIsFormModalOpen(false);
      await loadSubjects();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setFormErrors({ submit: err.message || 'Erro ao salvar disciplina.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!subjectToDelete) return;
    try {
      setDeleting(true);
      await api.subjects.delete(subjectToDelete.id);
      setIsDeleteModalOpen(false);
      setSuccessMessage('Disciplina e tarefas vinculadas excluídas com sucesso!');
      await loadSubjects();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setError(err.message || 'Erro ao excluir disciplina.');
    } finally {
      setDeleting(false);
      setSubjectToDelete(null);
    }
  };

  const filteredSubjects = subjects.filter((s) => {
    const query = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(query) ||
      (s.professor && s.professor.toLowerCase().includes(query))
    );
  });

  return (
    <div>
      <div className="page-header-row">
        <div className="page-heading">
          <h2>Minhas Disciplinas</h2>
          <p>Cadastre, edite e acompanhe o cronograma das suas matérias acadêmicas.</p>
        </div>
        <div>
          <Button variant="primary" onClick={openCreateModal}>
            + Nova Disciplina
          </Button>
        </div>
      </div>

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

      {/* Barra de Busca */}
      <div style={{ marginBottom: '24px', maxWidth: '400px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="🔍 Buscar disciplina por nome ou professor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading message="Carregando lista de disciplinas..." />
      ) : filteredSubjects.length === 0 ? (
        <EmptyState
          icon="📚"
          title={searchTerm ? 'Nenhuma disciplina encontrada' : 'Você ainda não possui disciplinas cadastradas'}
          message={searchTerm ? 'Tente pesquisar com outro termo.' : 'Adicione suas disciplinas do semestre para organizar trabalhos e prazos.'}
          actionText={!searchTerm ? 'Adicionar Disciplina' : ''}
          onAction={openCreateModal}
        />
      ) : (
        <div className="subjects-grid">
          {filteredSubjects.map((sub) => (
            <SubjectCard
              key={sub.id}
              subject={sub}
              onEdit={openEditModal}
              onDelete={openDeleteModal}
            />
          ))}
        </div>
      )}

      {/* Modal de Criação / Edição de Disciplina */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingSubject ? 'Editar Disciplina' : 'Nova Disciplina Acadêmica'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormModalOpen(false)} disabled={submitting}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleFormSubmit} disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar'}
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
            label="Nome da Disciplina"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ex: Banco de Dados"
            required
            error={formErrors.name}
          />

          <Input
            label="Nome do Professor(a)"
            value={formData.professor}
            onChange={(e) => setFormData({ ...formData, professor: e.target.value })}
            placeholder="Ex: Prof. Dr. Carlos Alberto"
          />

          <Input
            label="Carga Horária (em horas)"
            type="number"
            value={formData.workload}
            onChange={(e) => setFormData({ ...formData, workload: e.target.value })}
            placeholder="Ex: 60"
            error={formErrors.workload}
          />

          <div className="form-group">
            <label className="form-label">Ementa / Descrição</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva o conteúdo programático ou observações..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Data de Início"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            />

            <Input
              label="Data de Término"
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              error={formErrors.end_date}
            />
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão (Seção 19) */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Excluir Disciplina"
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
            Tem certeza que deseja excluir a disciplina <strong>"{subjectToDelete?.name}"</strong>?
          </p>
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#92400e' }}>
            ⚠️ <strong>Atenção:</strong> Todas as tarefas acadêmicas vinculadas a esta disciplina também serão excluídas do banco de dados (exclusão em cascata).
          </div>
        </div>
      </Modal>
    </div>
  );
}
