# OpenSpec — SPEC-01: Módulo de Autenticação e Usuários

## 1. Nome da Funcionalidade
Módulo de Autenticação de Usuários (Cadastro, Login, Recuperação de Senha, Logout e Proteção de Rotas).

## 2. Objetivo
Permitir que estudantes criem contas com segurança, acessem suas áreas exclusivas, recuperem acesso esquecido e garantam a privacidade de seus registros acadêmicos.

## 3. Problema Resolvido
Evitar acesso não autorizado a dados pessoais acadêmicos e garantir que cada estudante veja apenas suas próprias disciplinas e tarefas.

## 4. Dados Necessários
- Cadastro: `name`, `email`, `password`, `confirmPassword`.
- Login: `email`, `password`.
- Recuperação: `email`.

## 5. Estrutura dos Dados
```json
{
  "id": "usr-uuid-v4",
  "name": "Lucas Silva",
  "email": "lucas@exemplo.com",
  "token": "session-token-jwt-style",
  "created_at": "2026-09-05T21:00:00Z",
  "updated_at": "2026-09-05T21:00:00Z"
}
```

## 6. Regras de Negócio
1. O e-mail deve ser único em toda a base de dados.
2. Senhas não são armazenadas em texto plano (utiliza hashing SHA-256 no backend).
3. Usuários deslogados não podem acessar `/dashboard`, `/subjects`, `/tasks` ou `/profile`.
4. Ao tentar acessar rota privada deslogado, redirecionar para `/login`.
5. Sessão mantida através de token no `localStorage` com verificação ativa no `AuthContext`.

## 7. Entradas
- `POST /auth/signup`: `{ name, email, password }`
- `POST /auth/login`: `{ email, password }`
- `POST /auth/recovery`: `{ email }`

## 8. Saídas
- Sucesso: `{ success: true, user: { id, name, email }, token: "..." }`
- Erro: `{ success: false, error: "Mensagem descritiva do erro" }`

## 9. Validações
- Nome obrigatório (mínimo 3 caracteres);
- E-mail com formato válido (regex de email);
- Senha obrigatória (mínimo 6 caracteres);
- Senha e confirmação de senha idênticas no cadastro.

## 10. Casos de Erro
- E-mail já cadastrado (HTTP 409 Conflict);
- Credenciais inválidas (HTTP 401 Unauthorized);
- E-mail não encontrado na recuperação (HTTP 404 Not Found);
- Token expirado ou adulterado (HTTP 401 Unauthorized).

## 11. Alterações no Frontend
- Páginas: `/pages/Login/`, `/pages/Register/`, `/pages/ForgotPassword/`, `/pages/Profile/`.
- Contexto: `/context/AuthContext.jsx` com `useAuth()`.
- Componente `ProtectedRoute`.

## 12. Alterações no Backend
- Endpoints `POST /auth/signup`, `POST /auth/login`, `POST /auth/recovery`.
- Tabela `users` com restrição UNIQUE em `email`.

## 13. Alterações no Python
- O Python não manipula senhas diretamente; recebe apenas identificadores de usuário e nomes para compor saudações em relatórios.

## 14. Testes
- Testar cadastro com sucesso;
- Testar cadastro com e-mail duplicado;
- Testar cadastro com senhas divergentes;
- Testar login com senha correta e incorreta;
- Testar logout e bloqueio de rota protegida.
