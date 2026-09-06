# Plano de Implementação - MVP Cadastro de Clientes e Usuários

Construção de uma aplicação completa (MVP) para autenticação e gestão de usuários/clientes com arquitetura modular baseada em **Repository Pattern**, interface moderna e responsiva pronta para execução imediata no navegador (sem necessidade de instalar dependências externas).

## 1. Requisitos do Sistema

### 1.1 Tela de Login
- **Campos**:
  - `Login` (Usuário / E-mail)
  - `Senha` (com botão de alternar visibilidade)
- **Ações / Botões**:
  - `Entrar` (Autenticação do usuário)
  - `Esqueci minha senha` (Modal de recuperação/redefinição com envio simulado e validação)
  - `Cadastrar` (Abre formulário de novo cadastro com todos os campos do repositório)

### 1.2 Repositório de Usuários (`UserRepository`)
Estrutura de dados com os campos obrigatórios e métodos de manipulação:
- **Campos do Usuário**:
  - `id`: Identificador único (UUID / Auto-increment)
  - `login`: Nome de usuário único
  - `senha`: Senha segura (armazenada com hash/encoding)
  - `situacao`: Situação cadastral (`Ativo`, `Inativo`, `Pendente`)
  - `email`: E-mail válido e único
  - `telefone`: Telefone com formatação/máscara `(XX) XXXXX-XXXX`
  - `dataCadastro`: Data e hora de criação
- **Métodos do Repositório**:
  - `salvar(usuario)`: Registra novo usuário com validação de unicidade (`login` e `email`)
  - `buscarPorLogin(login)`: Busca registro por login
  - `buscarPorEmail(email)`: Busca registro por e-mail
  - `buscarPorId(id)`: Busca registro por ID
  - `listarTodos(filtros)`: Retorna todos os usuários (com suporte a busca e filtro por situação)
  - `atualizar(id, novosDados)`: Atualiza dados do usuário (ex: alterar situação, telefone, email)
  - `excluir(id)`: Remove usuário do repositório
  - `redefinirSenha(loginOuEmail, novaSenha)`: Atualiza a senha no repositório

### 1.3 Painel de Gestão pós-Login (Dashboard do MVP)
- Exibição dos dados do usuário autenticado no topo com botão `Sair`
- Tabela de gerenciamento de clientes/usuários listando:
  - `Login`, `E-mail`, `Telefone`, `Situação` (com badges coloridos para Ativo, Inativo, Pendente), `Data de Cadastro`
- Ações no painel:
  - Adicionar novo cliente/usuário
  - Alterar situação (`Ativo`, `Inativo`, `Pendente`)
  - Excluir registro
  - Busca em tempo real por nome, login, e-mail ou telefone

---

## 2. Estrutura de Arquivos Proposta

```
c:/Users/User/Documents/projeto mvp/
├── index.html                  # Tela principal: Login, Cadastro, Esqueci Senha e Painel
├── css/
│   └── styles.css              # Estilos modernos, responsivos, tema limpo (Design System)
├── js/
│   ├── models/
│   │   └── Usuario.js          # Classe de Entidade Usuario com validações
│   ├── repositories/
│   │   └── UserRepository.js   # Repositório com persistência em LocalStorage + Dados iniciais (Seed)
│   ├── services/
│   │   ├── AuthService.js      # Regras de negócio de autenticação e sessão
│   │   └── NotificationService.js # Alertas e feedbacks visuais amigáveis (Toasts)
│   └── app.js                  # Controle dos eventos da interface e manipulação do DOM
└── README.md                   # Documentação detalhada do projeto e instruções de uso
```

---

## 3. Plano de Verificação

### 3.1 Testes Funcionais
1. **Validação de Login**:
   - Tentar logar com dados inválidos -> Mensagem de erro adequada.
   - Logar com usuário pré-cadastrado (seed) -> Acesso liberado ao painel.
2. **Cadastro de Usuário**:
   - Cadastrar com todos os campos (`login`, `senha`, `situacao`, `email`, `telefone`).
   - Tentar cadastrar login ou e-mail já existente -> Alerta de duplicidade.
   - Verificar máscara automática de telefone `(XX) XXXXX-XXXX`.
3. **Esqueci Minha Senha**:
   - Informar login/e-mail cadastrado e redefinir senha com sucesso.
   - Fazer login com a nova senha.
4. **Repositório e Persistência**:
   - Atualizar a página e constatar que os dados cadastrados permanecem salvos.
   - Alterar a situação de um cliente de `Ativo` para `Inativo` e verificar a persistência.
