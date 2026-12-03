"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Kanban,
  Calendar as CalendarIcon,
  Building2,
  Users,
  DollarSign,
  Wallet,
  BarChart3,
  TrendingUp,
  TrendingDown,
  FolderGit2,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  ExternalLink,
  GitBranch,
  Tag,
  FileText,
  Shield,
  Lock,
  RefreshCw,
  Check,
  Info,
  CalendarDays,
  ListFilter,
  ArrowRight,
  Briefcase,
  UserCheck,
  Download,
  CheckSquare,
  LogOut
} from 'lucide-react';

// ==========================================
// UTILITÁRIOS DE FORMATAÇÃO E MÁSCARAS (BR)
// ==========================================

const formatCurrencyBRL = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(num);
};

// Entrada monetária da direita para a esquerda (centavos primeiro)
const parseRightToLeftCurrency = (rawString) => {
  const digits = String(rawString).replace(/\D/g, '');
  if (!digits) return 0;
  return parseInt(digits, 10) / 100;
};

const formatCPF = (v) => {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
};

const formatCNPJ = (v) => {
  const d = String(v).replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

const formatCEP = (v) => {
  const d = String(v).replace(/\D/g, '').slice(0, 8);
  return d.replace(/^(\d{5})(\d)/, '$1-$2');
};

const formatPhone = (v) => {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10) {
    return d
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return d
    .replace(/^(\d{2})(\d)/g, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
};

const formatDateBR = (isoDate) => {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const createSlug = (text) => {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const addDays = (dateStr, days) => {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + Number(days));
  return d.toISOString().split('T')[0];
};

const addMonths = (dateStr, months) => {
  const d = new Date(dateStr + 'T12:00:00');
  d.setMonth(d.getMonth() + Number(months));
  return d.toISOString().split('T')[0];
};

// ==========================================
// CONSTANTES DO SISTEMA (MÓDULOS DO RBAC)
// ==========================================

// Data atual do sistema (fuso local do navegador) no formato ISO AAAA-MM-DD
const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const MONTH_NAMES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const SYSTEM_MODULES = [
  { id: 'painel', label: 'Painel' },
  { id: 'kanban', label: 'Kanban' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'empresas', label: 'Empresas' },
  { id: 'usuarios', label: 'Usuários' },
  { id: 'financeiro', label: 'Financeiro' },
  { id: 'arquivos', label: 'Arquivos e projetos' },
];

// ==========================================
// COMPONENTE DE LOGOTIPO UPLY (INSPIRADO NA REFERÊNCIA)
// ==========================================

const UplyBrandLogo = ({ collapsed = false }) => (
  <div className="flex items-center gap-3 select-none">
    <div className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-[#081021] border border-cyan-500/20 shadow-lg shadow-cyan-500/10 shrink-0">
      <svg viewBox="0 0 64 64" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="uplyGradLeft" x1="12" y1="54" x2="36" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
          <linearGradient id="uplyGradRight" x1="22" y1="56" x2="50" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="45%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        {/* Escudo / U externo com seta ascendente */}
        <path
          d="M14 26V40C14 49 22 55 32 55C42 55 50 49 50 40V20L43 25V39C43 44.5 38.5 48.5 32 48.5C25.5 48.5 21 44.5 21 39V22L14 26Z"
          fill="url(#uplyGradRight)"
        />
        {/* U interno dinâmico subindo em seta */}
        <path
          d="M23 23V37C23 41.5 26.8 44.5 31.5 44.5C36.2 44.5 39 41.5 39 37V19H44L35.5 8L27 19H32V36.5C32 38.5 30.8 39.5 29.2 39.5C27.6 39.5 26.5 38.5 26.5 36.5V20.5L23 23Z"
          fill="url(#uplyGradLeft)"
        />
      </svg>
    </div>
    {!collapsed && (
      <div className="flex flex-col">
        <div className="flex items-baseline tracking-wider font-extrabold text-xl leading-none">
          <span className="text-white">UPL</span>
          <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">Y</span>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-cyan-400/80 font-semibold mt-0.5">
          Software Factory ERP
        </span>
      </div>
    )}
  </div>
);

// ==========================================
// COMPONENTE DE INPUT MONETÁRIO (DIREITA PARA ESQUERDA)
// ==========================================

const CurrencyInputBRL = ({ value, onChange, label, required = false, error = '' }) => {
  const handleKeyDownOrChange = (e) => {
    const raw = e.target.value;
    const numericValue = parseRightToLeftCurrency(raw);
    onChange(numericValue);
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
          {label} {required && <span className="text-emerald-400">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={formatCurrencyBRL(value)}
          onChange={handleKeyDownOrChange}
          placeholder="R$ 0,00"
          className={`w-full bg-[#070C17] border ${
            error ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-400'
          } rounded-xl px-3.5 py-2.5 text-right font-mono text-sm text-emerald-300 font-semibold focus:outline-none transition-colors`}
        />
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-500 pointer-events-none">
          BRL (digite os números)
        </span>
      </div>
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  );
};

// ==========================================
// SELETOR DE EMPRESA COM BUSCA E ENTER PARA PRIMEIRO RESULTADO
// ==========================================

const SearchableCompanySelector = ({ companies, selectedId, onSelect, filterType = 'all', label = 'Empresa (Cliente / Fornecedor)' }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedCompany = companies.find((c) => c.id === selectedId);

  const filteredCompanies = useMemo(() => {
    return companies.filter((c) => {
      if (filterType === 'Cliente' && c.registrationType === 'Fornecedor') return false;
      if (filterType === 'Fornecedor' && c.registrationType === 'Cliente') return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.tradeName && c.tradeName.toLowerCase().includes(q)) ||
        c.document.toLowerCase().includes(q)
      );
    });
  }, [companies, query, filterType]);

  useEffect(() => {
    const handleClickOutside = (ev) => {
      if (containerRef.current && !containerRef.current.contains(ev.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCompanies.length > 0) {
        onSelect(filteredCompanies[0].id);
        setQuery('');
        setIsOpen(false);
      }
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
        {label} <span className="text-emerald-400">*</span>
      </label>
      <div
        onClick={() => setIsOpen(true)}
        className="w-full bg-[#070C17] border border-slate-800 focus-within:border-cyan-400 rounded-xl px-3.5 py-2 text-sm text-slate-100 flex items-center justify-between cursor-pointer"
      >
        <input
          type="text"
          value={isOpen ? query : selectedCompany ? `${selectedCompany.tradeName || selectedCompany.name} (${selectedCompany.document})` : ''}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Digite para pesquisar e pressione Enter para o 1º resultado..."
          className="w-full bg-transparent focus:outline-none text-sm text-slate-100 placeholder-slate-500"
        />
        <Search className="w-4 h-4 text-cyan-400 shrink-0 ml-2" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1.5 w-full bg-[#0B1324] border border-slate-700/80 rounded-xl shadow-2xl max-h-56 overflow-y-auto divide-y divide-slate-800/60">
          <div className="px-3 py-1.5 bg-[#070C17] text-[11px] text-slate-400 flex items-center justify-between">
            <span>Pressione <kbd className="px-1.5 py-0.5 bg-slate-800 text-cyan-300 rounded">Enter</kbd> para selecionar o 1º</span>
            <span>{filteredCompanies.length} encontrada(s)</span>
          </div>
          {filteredCompanies.length === 0 ? (
            <div className="p-3 text-xs text-slate-400 text-center">
              Nenhuma empresa localizada para "{query}".
            </div>
          ) : (
            filteredCompanies.map((comp, idx) => (
              <button
                type="button"
                key={comp.id}
                onClick={() => {
                  onSelect(comp.id);
                  setQuery('');
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors flex items-center justify-between hover:bg-cyan-500/10 ${
                  idx === 0 && query ? 'bg-cyan-500/10 border-l-2 border-cyan-400' : ''
                }`}
              >
                <div>
                  <p className="font-semibold text-slate-100">
                    {comp.tradeName || comp.name}
                    {idx === 0 && query && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                        Enter ↵
                      </span>
                    )}
                  </p>
                  <p className="text-slate-400 text-[11px]">{comp.name} • {comp.document}</p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {comp.registrationType}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// APLICAÇÃO PRINCIPAL (UPLY MVP)
// ==========================================

export default function App() {
  // Autenticação (Tela de Login)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Navegação e controle de interface
  const [activeMenu, setActiveMenu] = useState('painel');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null);

  // Estados principais de dados (carregados do Supabase via /api/bootstrap)
  const [currentUser, setCurrentUser] = useState(null);
  const [kanbanStages, setKanbanStages] = useState([]);
  const [kanbanStageObjects, setKanbanStageObjects] = useState([]);
  const [kanbanPipes, setKanbanPipes] = useState([]);
  const [activePipeId, setActivePipeId] = useState('');
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState({ entrada: [], saida: [] });
  const [finances, setFinances] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [quickCompanyFromProject, setQuickCompanyFromProject] = useState(false);
  const [accountModal, setAccountModal] = useState({ open: false, mode: 'create', data: { name: '', bank: '', branch: '', number: '', openingBalance: 0 } });
  const [repos, setRepos] = useState([]);

  // Sistema de notificações (Toasts discretos)
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Modal de confirmação universal (para exclusões, descartar alterações ou mudanças críticas no Kanban)
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirmar',
    variant: 'danger',
    onConfirm: null
  });

  const askConfirmation = ({ title, description, confirmLabel = 'Confirmar', variant = 'danger', onConfirm }) => {
    setConfirmDialog({
      open: true,
      title,
      description,
      confirmLabel,
      variant,
      onConfirm
    });
  };

  // ==========================================
  // SESSÃO, HELPER DE API E CARGA INICIAL (BOOTSTRAP)
  // ==========================================

  // Limpa todo o estado em memória e retorna para a tela de login
  const resetSessionState = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setKanbanStages([]);
    setKanbanStageObjects([]);
    setKanbanPipes([]);
    setActivePipeId('');
    setUsers([]);
    setCompanies([]);
    setIndustries([]);
    setProjects([]);
    setAppointments([]);
    setTasks([]);
    setCategories({ entrada: [], saida: [] });
    setFinances([]);
    setAccounts([]);
    setQuickCompanyFromProject(false);
    setAccountModal({ open: false, data: { name: '', bank: '', branch: '', number: '', openingBalance: 0 } });
    setRepos([]);
    setActiveMenu('painel');
    setMobileMenuOpen(false);
    setConfirmDialog((prev) => ({ ...prev, open: false }));
    setProjectModal({ open: false, mode: 'create', data: null });
    setStagesModalOpen(false);
    setAppointmentModal({ open: false, mode: 'create', data: null });
    setTaskModal({ open: false, mode: 'create', data: null });
    setCompanyModal({ open: false, mode: 'create', data: null });
    setUserModal({ open: false, mode: 'create', data: null });
    setFinanceModal({ open: false, mode: 'create', data: null });
    setRepoModal({ open: false, mode: 'create', data: null });
  };

  /**
   * Helper central de comunicação com o backend.
   * - Envia o cookie HttpOnly (uply_token) com credentials: 'include' (renovação automática +28h).
   * - 401: encerra a sessão local e volta para o login.
   * - 403: exibe a mensagem de permissão retornada pelo backend.
   */
  const apiFetch = async (url, options = {}) => {
    const { body, headers, skipAuthRedirect = false, ...rest } = options;
    const init = {
      credentials: 'include',
      cache: 'no-store',
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(headers || {})
      }
    };
    if (body !== undefined) {
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    let res;
    try {
      res = await fetch(url, init);
    } catch {
      const netErr = new Error('Falha de conexão com o servidor. Verifique sua rede e tente novamente.');
      netErr.status = 0;
      throw netErr;
    }

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (res.status === 401) {
      const err = new Error(data?.error || 'Sessão expirada. Faça login novamente.');
      err.status = 401;
      if (!skipAuthRedirect) {
        resetSessionState();
        addToast('Sessão expirada. Faça login novamente.', 'error');
        err.handled = true;
      }
      throw err;
    }

    if (res.status === 403) {
      const msg = data?.error || 'Você não possui permissão para executar esta ação.';
      addToast(msg, 'error');
      const err = new Error(msg);
      err.status = 403;
      err.handled = true;
      throw err;
    }

    if (!res.ok) {
      const err = new Error(data?.error || `Erro ${res.status} ao comunicar com o servidor.`);
      err.status = res.status;
      throw err;
    }

    return data;
  };

  // Exibe erro em Toast apenas se ainda não foi tratado pelo apiFetch (401/403)
  const handleApiError = (err, fallbackMessage) => {
    if (err?.handled) return;
    addToast(err?.message || fallbackMessage, 'error');
  };

  const pickFirstAccessibleMenu = (user) => {
    const perms = user?.permissions || {};
    if (perms.painel?.access) return 'painel';
    const first = SYSTEM_MODULES.find((m) => perms[m.id]?.access);
    return first ? first.id : 'painel';
  };

  // Carrega todos os dados ativos (eliminado = false) permitidos para o usuário logado
  const carregarDadosDoSistema = async () => {
    setIsBootstrapping(true);
    try {
      const data = await apiFetch('/api/bootstrap');
      if (data?.currentUser) {
        setCurrentUser((prev) => ({ ...(prev || {}), ...data.currentUser }));
      }
      setKanbanStages(Array.isArray(data?.kanbanStages) ? data.kanbanStages : []);
      const stageObjects = Array.isArray(data?.kanbanStageObjects) ? data.kanbanStageObjects : [];
      const pipes = Array.isArray(data?.kanbanPipes) ? data.kanbanPipes : [];
      setKanbanStageObjects(stageObjects);
      setKanbanPipes(pipes);
      setActivePipeId((previous) => pipes.some((pipe) => pipe.id === previous) ? previous : pipes[0]?.id || '');
      setIndustries(Array.isArray(data?.industries) ? data.industries : []);
      setCategories({
        entrada: data?.categories?.entrada || [],
        saida: data?.categories?.saida || []
      });
      setUsers(Array.isArray(data?.users) ? data.users : []);
      setCompanies(Array.isArray(data?.companies) ? data.companies : []);
      setProjects(Array.isArray(data?.projects) ? data.projects : []);
      setAppointments(Array.isArray(data?.appointments) ? data.appointments : []);
      setTasks(Array.isArray(data?.tasks) ? data.tasks : []);
      setFinances(Array.isArray(data?.finances) ? data.finances : []);
      setAccounts(Array.isArray(data?.accounts) ? data.accounts : []);
      setRepos(Array.isArray(data?.repos) ? data.repos : []);
      return true;
    } catch (err) {
      handleApiError(err, 'Não foi possível carregar os dados do sistema.');
      return false;
    } finally {
      setIsBootstrapping(false);
    }
  };

  // Validação da sessão ativa ao abrir a aplicação (cookie HttpOnly JWT)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await apiFetch('/api/auth/me', { skipAuthRedirect: true });
        if (cancelled || !me?.user) return;
        setCurrentUser(me.user);
        setActiveMenu(pickFirstAccessibleMenu(me.user));
        setIsAuthenticated(true);
        await carregarDadosDoSistema();
      } catch {
        // Sem sessão válida: permanece na tela de login
      } finally {
        if (!cancelled) setIsCheckingSession(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    setLoadingAction('logout');
    try {
      await apiFetch('/api/auth/logout', { method: 'POST', skipAuthRedirect: true });
    } catch {
      // Mesmo com falha no servidor, a sessão local é encerrada
    } finally {
      setLoadingAction(null);
    }
    resetSessionState();
    setLoginPassword('');
    addToast('Sessão encerrada com segurança.', 'info');
  };

  const canDo = (moduleKey, action = 'access') => {
    const modPerm = currentUser?.permissions?.[moduleKey];
    if (!modPerm) return false;
    return Boolean(modPerm[action]);
  };

  const handleNavigate = (menuId) => {
    if (!canDo(menuId, 'access')) {
      addToast(`Seu perfil (${currentUser?.name || 'usuário'}) não possui permissão de acesso ao módulo "${menuId}".`, 'error');
      return;
    }
    setIsLoadingView(true);
    setActiveMenu(menuId);
    setMobileMenuOpen(false);
    setTimeout(() => setIsLoadingView(false), 180);
  };

  // Helpers de relacionamento
  const getCompanyName = (id) => {
    const c = companies.find((item) => item.id === id);
    return c ? c.tradeName || c.name : 'Empresa não vinculada';
  };

  const getUserName = (id) => {
    const u = users.find((item) => item.id === id);
    return u ? u.name : 'Não atribuído';
  };

  const getProjectName = (id) => {
    const p = projects.find((item) => item.id === id);
    return p ? p.name : 'Projeto Geral';
  };

  // Data de referência dinâmica (data atual real do sistema)
  const [todayIso, setTodayIso] = useState('2026-03-01');
  useEffect(() => {
    setTodayIso(getTodayISO());
  }, []);

  const TODAY_ISO = todayIso;
  const CURRENT_YEAR = Number(TODAY_ISO.slice(0, 4));
  const CURRENT_MONTH_INDEX = Number(TODAY_ISO.slice(5, 7)) - 1;
  const CURRENT_MONTH_PREFIX = TODAY_ISO.slice(0, 7);
  const CURRENT_QUARTER = Math.floor(CURRENT_MONTH_INDEX / 3) + 1;

  // ==========================================
  // 1. MÓDULO: PAINEL (DASHBOARD)
  // ==========================================
  const [dashboardPeriod, setDashboardPeriod] = useState('todos'); // 'mes', 'trimestre', 'todos'

  const renderPainel = () => {
    const quarterPrefixes = [0, 1, 2].map((offset) => {
      const monthIdx = (CURRENT_QUARTER - 1) * 3 + offset;
      return `${CURRENT_YEAR}-${String(monthIdx + 1).padStart(2, '0')}`;
    });

    const filterByPeriod = (dateStr) => {
      if (!dateStr || dashboardPeriod === 'todos') return true;
      if (dashboardPeriod === 'mes') return dateStr.startsWith(CURRENT_MONTH_PREFIX);
      if (dashboardPeriod === 'trimestre') {
        return quarterPrefixes.some((prefix) => dateStr.startsWith(prefix));
      }
      return true;
    };

    const filteredFinances = finances.filter((f) => filterByPeriod(f.dueDate));

    const totalReceber = filteredFinances
      .filter((f) => f.type === 'receber' && f.status !== 'cancelado')
      .reduce((acc, cur) => acc + cur.value, 0);

    const totalRecebido = filteredFinances
      .filter((f) => f.type === 'receber' && f.status === 'pago')
      .reduce((acc, cur) => acc + cur.value, 0);

    const totalPagar = filteredFinances
      .filter((f) => f.type === 'pagar' && f.status !== 'cancelado')
      .reduce((acc, cur) => acc + cur.value, 0);

    const totalPago = filteredFinances
      .filter((f) => f.type === 'pagar' && f.status === 'pago')
      .reduce((acc, cur) => acc + cur.value, 0);

    const saldoPrevisto = totalReceber - totalPagar;

    // Projetos atrasados ou próximos do prazo (até 7 dias)
    const activeProjects = projects.filter(
      (p) => !['Concluído', 'Faturado', 'Cancelado'].includes(p.stage)
    );
    const urgentProjects = activeProjects.filter((p) => {
      if (!p.deadline) return false;
      return p.deadline <= addDays(TODAY_ISO, 7);
    });

    // Próximos compromissos (a partir de hoje)
    const nextAppointments = [...appointments]
      .filter((a) => !a.date || a.date >= TODAY_ISO)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .slice(0, 4);

    // Resumo por categoria
    const revenueByCategory = {};
    const expenseByCategory = {};
    filteredFinances.forEach((f) => {
      if (f.status === 'cancelado') return;
      if (f.type === 'receber') {
        revenueByCategory[f.category] = (revenueByCategory[f.category] || 0) + f.value;
      } else {
        expenseByCategory[f.category] = (expenseByCategory[f.category] || 0) + f.value;
      }
    });

    return (
      <div className="space-y-6">
        {/* Cabeçalho e filtro de período */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Visão Executiva em Tempo Real
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              Painel Operacional UPLY
            </h1>
            <p className="text-sm text-slate-400">
              Acompanhamento centralizado de engenharia, entregas, agenda e fluxo financeiro.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#060A12] p-1.5 rounded-xl border border-slate-800 self-start sm:self-auto">
            {[
              { id: 'mes', label: `${MONTH_NAMES_PT[CURRENT_MONTH_INDEX]}/${String(CURRENT_YEAR).slice(2)}` },
              { id: 'trimestre', label: `${CURRENT_QUARTER}º Trimestre` },
              { id: 'todos', label: 'Todo o Período' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDashboardPeriod(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  dashboardPeriod === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs Financeiros e Operacionais */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Contas a Receber
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-white mt-3">
              {formatCurrencyBRL(totalReceber)}
            </p>
            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Recebido: {formatCurrencyBRL(totalRecebido)}
            </p>
          </div>

          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Contas a Pagar
              </span>
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                <ArrowDownRight className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-white mt-3">
              {formatCurrencyBRL(totalPagar)}
            </p>
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Liquidado: {formatCurrencyBRL(totalPago)}
            </p>
          </div>

          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Resultado Projetado
              </span>
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <p className={`text-2xl font-extrabold mt-3 ${saldoPrevisto >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
              {formatCurrencyBRL(saldoPrevisto)}
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Balanço entre entradas e saídas ativas
            </p>
          </div>

          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pipeline em Execução
              </span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Kanban className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-white mt-3">
              {projects.length} projetos
            </p>
            <p className="text-xs text-amber-400 mt-2 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {urgentProjects.length} com prazo próximo ou vencido
            </p>
          </div>
        </div>

        {/* Projetos por etapa do Kanban */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Projetos por Etapa do Kanban</h2>
              <p className="text-xs text-slate-400">Distribuição do fluxo completo da fábrica de software</p>
            </div>
            <button
              onClick={() => handleNavigate('kanban')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              Abrir Quadro Kanban <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
            {kanbanStageObjects.map((stage) => {
              const count = projects.filter((p) => p.stageId === stage.id || (!p.stageId && p.stage === stage.nome)).length;
              const stageSum = projects
                .filter((p) => p.stageId === stage.id || (!p.stageId && p.stage === stage.nome))
                .reduce((acc, cur) => acc + (Number(cur.value) || 0), 0);
              return (
                <div
                  key={stage.id}
                  onClick={() => handleNavigate('kanban')}
                  className="bg-[#060A12] border border-slate-800/90 hover:border-cyan-500/40 rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-slate-300 leading-tight line-clamp-2">
                      {stage.nome}
                    </span>
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-cyan-500/15 text-cyan-300 shrink-0">
                      {count}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-emerald-400/90 mt-3 truncate">
                    {formatCurrencyBRL(stageSum)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Grid Central: Alertas de Prazo + Próximos Compromissos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Projetos próximos do prazo ou atrasados */}
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Atenção de Prazos (Atrasados / Próximos)
                </h2>
                <span className="text-xs text-slate-400">Ref: {formatDateBR(TODAY_ISO)}</span>
              </div>

              <div className="space-y-3">
                {urgentProjects.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-400 bg-[#060A12] rounded-xl border border-slate-800">
                    Nenhum projeto com prazo crítico no momento.
                  </div>
                ) : (
                  urgentProjects.map((proj) => {
                    const isLate = proj.deadline < TODAY_ISO;
                    return (
                      <div
                        key={proj.id}
                        className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                isLate
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {isLate ? 'Atrasado' : 'Prazo Próximo'}
                            </span>
                            <span className="text-xs text-cyan-400 font-medium">{proj.stage}</span>
                          </div>
                          <p className="font-semibold text-sm text-white mt-1">{proj.name}</p>
                          <p className="text-xs text-slate-400">
                            Cliente: {getCompanyName(proj.companyId)} • Resp: {getUserName(proj.responsibleId)}
                          </p>
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <p className="text-xs font-mono font-semibold text-slate-200">
                            Prazo: {formatDateBR(proj.deadline)}
                          </p>
                          <p className="text-xs font-mono text-emerald-400">
                            {formatCurrencyBRL(proj.value)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <button
              onClick={() => handleNavigate('kanban')}
              className="mt-4 w-full py-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              Gerenciar Prazos no Kanban
            </button>
          </div>

          {/* Próximos compromissos da agenda */}
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-cyan-400" />
                  Próximos Compromissos da Agenda
                </h2>
                <button
                  onClick={() => handleNavigate('agenda')}
                  className="text-xs text-cyan-400 hover:underline"
                >
                  Ver agenda completa
                </button>
              </div>

              <div className="space-y-3">
                {nextAppointments.map((app) => (
                  <div
                    key={app.id}
                    className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800/90 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-center shrink-0">
                        <p className="text-xs font-bold text-cyan-300">{formatDateBR(app.date).slice(0, 5)}</p>
                        <p className="text-[11px] font-mono text-emerald-400">{app.time}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{app.title}</p>
                        <p className="text-xs text-slate-400 line-clamp-1">{app.description}</p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {getCompanyName(app.companyId)} • Resp: {getUserName(app.userId)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleNavigate('agenda')}
              className="mt-4 w-full py-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              Agendar Novo Compromisso
            </button>
          </div>
        </div>

        {/* Categorias de Receitas e Despesas & Vencimentos Próximos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-4">
              Distribuição por Categorias (Receitas vs. Despesas)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#060A12] p-4 rounded-xl border border-slate-800">
                <span className="text-xs font-bold uppercase text-emerald-400">Entradas por Categoria</span>
                <div className="mt-3 space-y-2.5">
                  {Object.entries(revenueByCategory).length === 0 ? (
                    <p className="text-xs text-slate-500">Sem lançamentos no período.</p>
                  ) : (
                    Object.entries(revenueByCategory).map(([cat, val]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-300 truncate pr-2">{cat}</span>
                          <span className="font-mono text-emerald-400 shrink-0">{formatCurrencyBRL(val)}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                            style={{ width: `${Math.min(100, (val / (totalReceber || 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-[#060A12] p-4 rounded-xl border border-slate-800">
                <span className="text-xs font-bold uppercase text-rose-400">Saídas por Categoria</span>
                <div className="mt-3 space-y-2.5">
                  {Object.entries(expenseByCategory).length === 0 ? (
                    <p className="text-xs text-slate-500">Sem lançamentos no período.</p>
                  ) : (
                    Object.entries(expenseByCategory).map(([cat, val]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-300 truncate pr-2">{cat}</span>
                          <span className="font-mono text-rose-400 shrink-0">{formatCurrencyBRL(val)}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-500 to-amber-500"
                            style={{ width: `${Math.min(100, (val / (totalPagar || 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Contas Pendentes e Vencimentos Próximos</h2>
              <button
                onClick={() => handleNavigate('financeiro')}
                className="text-xs text-cyan-400 hover:underline"
              >
                Ir para Financeiro
              </button>
            </div>
            <div className="space-y-2.5">
              {finances
                .filter((f) => f.status === 'pendente' || f.status === 'vencido')
                .slice(0, 4)
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-[#060A12] border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            item.type === 'receber'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {item.type === 'receber' ? 'A Receber' : 'A Pagar'}
                        </span>
                        <span className="text-xs font-semibold text-white">{item.description}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {getCompanyName(item.companyId)} • Venc: {formatDateBR(item.dueDate)}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-mono font-bold shrink-0 ${
                        item.type === 'receber' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatCurrencyBRL(item.value)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // 2. MÓDULO: KANBAN DE PROJETOS
  // ==========================================
  const [kanbanSearch, setKanbanSearch] = useState('');
  const [projectModal, setProjectModal] = useState({ open: false, mode: 'create', data: null });
  const [projectFormDirty, setProjectFormDirty] = useState(false);
  const [draggingProjectId, setDraggingProjectId] = useState(null);
  const [stagesModalOpen, setStagesModalOpen] = useState(false);
  const [newStageNameInput, setNewStageNameInput] = useState('');
  const [newPipeNameInput, setNewPipeNameInput] = useState('');
  const [managerPipeId, setManagerPipeId] = useState('');
  const activePipeStages = kanbanStageObjects.filter((stage) => stage.pipeline_id === activePipeId);
  const managerPipeStages = kanbanStageObjects.filter((stage) => stage.pipeline_id === managerPipeId);
  const getProjectPipeId = (project) => {
    const stage = kanbanStageObjects.find((item) => item.id === project.stageId) ||
      kanbanStageObjects.find((item) => item.nome === project.stage);
    return stage?.pipeline_id || '';
  };

  const handleAddKanbanPipe = async (e) => {
    e.preventDefault();
    const name = newPipeNameInput.trim();
    if (!name) return;
    if (!canDo('kanban', 'create')) return addToast('Você não tem permissão para incluir pipes no Kanban.', 'error');
    setLoadingAction('addPipe');
    try {
      const result = await apiFetch('/api/kanban/pipes', { method: 'POST', body: { name } });
      const created = result?.pipe;
      if (!created?.id) throw new Error('O servidor não retornou o pipe criado.');
      setKanbanPipes((previous) => [...previous, created]);
      setActivePipeId(created.id);
      setManagerPipeId(created.id);
      setNewPipeNameInput('');
      addToast(`Pipe "${created.nome}" criado. Agora adicione as colunas dele.`, 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao criar pipe do Kanban.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleAddKanbanStage = async (e) => {
    e.preventDefault();
    const trimmed = newStageNameInput.trim();
    if (!trimmed) return;
    if (!canDo('kanban', 'create')) {
      addToast('Você não tem permissão para incluir etapas no Kanban.', 'error');
      return;
    }
    const pipeId = managerPipeId || activePipeId;
    if (!pipeId) {
      addToast('Crie ou selecione um pipe antes de adicionar colunas.', 'error');
      return;
    }
    if (kanbanStageObjects.some((stage) => stage.pipeline_id === pipeId && stage.nome.toLowerCase() === trimmed.toLowerCase())) {
      addToast('Já existe uma coluna com este nome neste pipe.', 'error');
      return;
    }
    setLoadingAction('addStage');
    try {
      const data = await apiFetch('/api/kanban/etapas', {
        method: 'POST',
        body: { name: trimmed, pipeId }
      });
      const stageName = data?.stage || trimmed;
      const stageObject = data?.stageObject;
      if (stageObject) setKanbanStageObjects((prev) => [...prev, stageObject]);
      setKanbanStages((prev) => [...prev, stageName]);
      setNewStageNameInput('');
      addToast(`Etapa "${stageName}" adicionada ao Kanban!`, 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao adicionar etapa ao Kanban.');
    } finally{
      setLoadingAction(null);
    }
  };

  const handleRemoveKanbanStage = (stageToRemove) => {
    const stageObj = typeof stageToRemove === 'string'
      ? kanbanStageObjects.find((stage) => stage.nome === stageToRemove && stage.pipeline_id === (managerPipeId || activePipeId))
      : stageToRemove;
    if (!stageObj) return;
    if (!canDo('kanban', 'delete')) {
      addToast('Você não tem permissão para remover etapas do Kanban.', 'error');
      return;
    }
    const pipeStages = kanbanStageObjects.filter((stage) => stage.pipeline_id === stageObj.pipeline_id && stage.id !== stageObj.id);
    if (pipeStages.length === 0) {
      addToast('Cada pipe precisa manter pelo menos uma coluna.', 'error');
      return;
    }
    const fallbackStage = pipeStages[0];
    const linkedProjects = projects.filter((p) => p.stageId === stageObj.id || (!p.stageId && p.stage === stageObj.nome));

    askConfirmation({
      title: `Remover coluna "${stageObj.nome}"?`,
      description:
        linkedProjects.length > 0
          ? `Existem ${linkedProjects.length} projeto(s) nesta coluna. Ao confirmar, eles serão movidos para "${fallbackStage.nome}" dentro do mesmo pipe.`
          : `Confirma a exclusão da coluna "${stageObj.nome}" deste pipe?`,
      confirmLabel: 'Remover Coluna',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await apiFetch(`/api/kanban/etapas?id=${encodeURIComponent(stageObj.id)}&pipeId=${encodeURIComponent(stageObj.pipeline_id)}`, {
            method: 'DELETE'
          });
          setKanbanStageObjects((prev) => prev.filter((stage) => stage.id !== stageObj.id));
          setKanbanStages((prev) => {
            const index = prev.indexOf(stageObj.nome);
            return index < 0 ? prev : [...prev.slice(0, index), ...prev.slice(index + 1)];
          });
          if (linkedProjects.length > 0) {
            try {
              const proj = await apiFetch('/api/projetos');
              setProjects(Array.isArray(proj?.projects) ? proj.projects : []);
            } catch {
              setProjects((prev) =>
                prev.map((p) => (p.stageId === stageObj.id ? { ...p, stageId: fallbackStage.id, stage: fallbackStage.nome } : p))
              );
            }
          }
          addToast(`Coluna "${stageObj.nome}" removida do pipe.`, 'info');
        } catch (err) {
          handleApiError(err, 'Erro ao remover etapa do Kanban.');
        }
      }
    });
  };

  const openProjectModal = (mode, project = null) => {
    if (mode === 'create' && !canDo('kanban', 'create')) {
      addToast('Você não tem permissão para incluir projetos.', 'error');
      return;
    }
    if (mode === 'edit' && !canDo('kanban', 'edit')) {
      addToast('Você não tem permissão para editar projetos.', 'error');
      return;
    }
    if (mode === 'create' && activePipeStages.length === 0) {
      addToast('Adicione ao menos uma coluna ao pipe selecionado antes de cadastrar projetos.', 'error');
      return;
    }
    setProjectFormDirty(false);
    const linkedCompany = project ? companies.find((company) => company.id === project.companyId) : null;
    setProjectModal({
      open: true,
      mode,
      data: project
        ? {
            ...project,
            lineItems: Array.isArray(project.lineItems) ? project.lineItems : [],
            customFields: Array.isArray(project.customFields) ? project.customFields : [],
            onboardingSlug: linkedCompany?.slug || '',
            onboardingPixKey: linkedCompany?.pixKey || '',
            onboardingExpenseCategory: linkedCompany?.defaultExpenseCategory || '',
            onboardingPassword: '',
            stageId: project.stageId || kanbanStageObjects.find((stage) => stage.nome === project.stage)?.id || ''
          }
        : {
            id: '',
            name: '',
            companyId: companies[0]?.id || '',
            responsibleId: users[0]?.id || '',
            deadline: addDays(TODAY_ISO, 30),
            value: 0,
            stageId: activePipeStages[0]?.id || '',
            stage: activePipeStages[0]?.nome || kanbanStages[0] || 'Projeção',
            description: '',
            lineItems: [],
            customFields: []
          }
    });
  };

  const handleMoveProjectStage = (project, newStageId) => {
    if (!canDo('kanban', 'edit')) {
      addToast('Seu usuário não possui permissão para mover projetos no Kanban.', 'error');
      return;
    }
    if (project.stageId === newStageId) return;
    const newStage = kanbanStageObjects.find((stage) => stage.id === newStageId);
    if (!newStage) return;

    const executeMove = async () => {
      try {
        const data = await apiFetch(`/api/projetos/${project.id}`, {
          method: 'PATCH',
          body: { stageId: newStage.id }
        });
        const updated = data?.project || { ...project, stageId: newStage.id, stage: newStage.nome };
        setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
          addToast(`Projeto "${project.name}" movido para "${newStage.nome}".`, 'success');
      } catch (err) {
        handleApiError(err, 'Erro ao mover o projeto de etapa.');
      }
    };

    // Avisos/confirmações quando a mudança exigir atenção
    if (['Cancelado', 'Faturado', 'Concluído'].includes(newStage.nome)) {
      askConfirmation({
        title: `Confirmar mudança para "${newStage.nome}"?`,
        description:
          newStage.nome === 'Cancelado'
            ? `Atenção: Mover "${project.name}" para Cancelado interrompe o acompanhamento ativo na fábrica.`
            : `Ao marcar "${project.name}" como "${newStage.nome}", verifique se os lançamentos financeiros e entregas no GitHub já foram revisados.`,
        confirmLabel: `Sim, mover para ${newStage.nome}`,
        variant: newStage.nome === 'Cancelado' ? 'danger' : 'primary',
        onConfirm: executeMove
      });
    } else {
      executeMove();
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    const d = projectModal.data;
    if (!d.name.trim() || !d.companyId || !d.responsibleId || !d.stageId) {
      addToast('Preencha nome do projeto, cliente, responsável e etapa.', 'error');
      return;
    }
    const payload = {
      name: d.name.trim(),
      companyId: d.companyId,
      responsibleId: d.responsibleId,
      stage: kanbanStageObjects.find((stage) => stage.id === d.stageId)?.nome || d.stage,
      stageId: d.stageId,
      deadline: d.deadline || null,
      value: Number(d.value) || 0,
      description: d.description || '',
      lineItems: Array.isArray(d.lineItems) ? d.lineItems : [],
      customFields: Array.isArray(d.customFields) ? d.customFields : []
    };
    setLoadingAction('saveProject');
    try {
      const selectedStageName = payload.stage.toLowerCase();
      const isOnboardingStage = selectedStageName.includes('fech') || selectedStageName.includes('onboard') || selectedStageName.includes('fatur') || selectedStageName.includes('conclu');
      if (projectModal.mode === 'edit' && isOnboardingStage) {
        const linkedCompany = companies.find((company) => company.id === d.companyId);
        if (linkedCompany) {
          await apiFetch(`/api/empresas/${linkedCompany.id}`, {
            method: 'PUT',
            body: {
              ...linkedCompany,
              slug: d.onboardingSlug || linkedCompany.slug,
              pixKey: d.onboardingPixKey || '',
              defaultExpenseCategory: d.onboardingExpenseCategory || '',
              initialPassword: d.onboardingPassword || ''
            }
          });
          setCompanies((previous) => previous.map((company) => company.id === linkedCompany.id ? {
            ...company,
            slug: d.onboardingSlug || linkedCompany.slug,
            pixKey: d.onboardingPixKey || '',
            defaultExpenseCategory: d.onboardingExpenseCategory || linkedCompany.defaultExpenseCategory,
            hasSavedPassword: Boolean(d.onboardingPassword) || linkedCompany.hasSavedPassword
          } : company));
        }
      }
      if (projectModal.mode === 'create') {
        const data = await apiFetch('/api/projetos', { method: 'POST', body: payload });
        setProjects((prev) => [data.project, ...prev]);
        addToast('Novo projeto cadastrado no Kanban!', 'success');
      } else {
        const data = await apiFetch(`/api/projetos/${d.id}`, { method: 'PUT', body: payload });
        setProjects((prev) => prev.map((p) => (p.id === d.id ? data.project : p)));
        addToast('Projeto atualizado com sucesso!', 'success');
      }
      setProjectFormDirty(false);
      setProjectModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar o projeto.');
    } finally {
      setLoadingAction(null);
    }
  };

  const renderKanban = () => {
    const filtered = projects.filter((p) => {
      if (!kanbanSearch.trim()) return true;
      const q = kanbanSearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        getCompanyName(p.companyId).toLowerCase().includes(q) ||
        getUserName(p.responsibleId).toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Kanban de Projetos</h1>
            <p className="text-xs text-slate-400">
              Acompanhe o ciclo de vida completo desde a projeção comercial até o faturamento.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kanbanSearch}
                onChange={(e) => setKanbanSearch(e.target.value)}
                placeholder="Filtrar projeto ou cliente..."
                className="bg-[#060A12] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="button"
              onClick={() => { setManagerPipeId(activePipeId || kanbanPipes[0]?.id || ''); setStagesModalOpen(true); }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#060A12] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-300 transition-colors"
            >
              <Filter className="w-3.5 h-3.5" /> Gerenciar Pipes e Colunas
            </button>
            <button
              onClick={() => openProjectModal('create')}
              disabled={activePipeStages.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" /> Novo Projeto
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {kanbanPipes.map((pipe) => {
            const pipeCount = projects.filter((project) => getProjectPipeId(project) === pipe.id).length;
            return <button key={pipe.id} type="button" onClick={() => setActivePipeId(pipe.id)} className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold border transition-colors ${activePipeId === pipe.id ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200' : 'bg-[#0B1221] border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'}`}>
              {pipe.nome}<span className="rounded-full bg-[#060A12] px-2 py-0.5 text-[10px] text-slate-400">{pipeCount}</span>
            </button>;
          })}
          {kanbanPipes.length === 0 && <p className="text-xs text-slate-400">Nenhum pipe cadastrado. Use “Gerenciar Pipes e Colunas” para criar o primeiro.</p>}
        </div>

        {/* Colunas horizontais com rolagem fluida */}
        <div className="kanban-scrollbar flex gap-4 overflow-x-auto pb-4 pt-1 select-none">
          {activePipeStages.map((stageObject) => {
            const stage = stageObject.nome;
            const stageProjects = filtered.filter((p) => getProjectPipeId(p) === activePipeId && (p.stageId ? p.stageId === stageObject.id : p.stage === stage));
            const totalStageVal = stageProjects.reduce((acc, cur) => acc + (Number(cur.value) || 0), 0);

            return (
              <div
                key={stageObject.id}
                onDragOver={(event) => {
                  if (!draggingProjectId) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  const projectId = event.dataTransfer.getData('text/plain') || draggingProjectId;
                  const project = projects.find((item) => item.id === projectId);
                  if (project) handleMoveProjectStage(project, stageObject.id);
                }}
                className={`w-80 shrink-0 bg-[#0B1221] border rounded-2xl flex flex-col max-h-[72vh] transition-colors ${draggingProjectId ? 'border-cyan-500/40' : 'border-slate-800/90'}`}
              >
                {/* Topo da coluna */}
                <div className="p-3.5 border-b border-slate-800/80 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        {stage}
                      </h3>
                    </div>
                    <p className="text-[11px] font-mono text-emerald-400 mt-0.5">
                      {formatCurrencyBRL(totalStageVal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#060A12] text-cyan-300 border border-slate-800">
                      {stageProjects.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveKanbanStage(stageObject)}
                      title={`Remover etapa "${stage}"`}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Lista de cartões */}
                <div className="p-3 space-y-3 overflow-y-auto flex-1">
                  {stageProjects.length === 0 ? (
                    <div className="border border-dashed border-slate-800 rounded-xl p-6 text-center">
                      <p className="text-xs text-slate-500">Nenhum projeto nesta etapa</p>
                    </div>
                  ) : (
                    stageProjects.map((proj) => {
                      const isOverdue =
                        proj.deadline < TODAY_ISO &&
                        !['Concluído', 'Faturado', 'Cancelado'].includes(proj.stage);

                      return (
                        <div
                          key={proj.id}
                          draggable={canDo('kanban', 'edit')}
                          onDragStart={(event) => {
                            setDraggingProjectId(proj.id);
                            event.dataTransfer.effectAllowed = 'move';
                            event.dataTransfer.setData('text/plain', proj.id);
                          }}
                          onDragEnd={() => window.setTimeout(() => setDraggingProjectId(null), 100)}
                          onClick={() => { if (!draggingProjectId) openProjectModal('edit', proj); }}
                          className={`bg-[#060A12] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-3.5 shadow-md transition-all group ${canDo('kanban', 'edit') ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${draggingProjectId === proj.id ? 'opacity-40' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-semibold text-cyan-400 truncate">
                              {getCompanyName(proj.companyId)}
                            </span>
                            <button
                              onClick={(event) => { event.stopPropagation(); openProjectModal('edit', proj); }}
                              className="text-slate-400 hover:text-white p-1 rounded"
                              title="Detalhes / Editar"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h4
                            onClick={() => { if (!draggingProjectId) openProjectModal('edit', proj); }}
                            className="text-sm font-bold text-white mt-1 cursor-pointer hover:text-cyan-300 transition-colors"
                          >
                            {proj.name}
                          </h4>

                          <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                            <div className="flex items-center justify-between">
                              <span>Responsável:</span>
                              <span className="text-slate-200 font-medium">{getUserName(proj.responsibleId)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Prazo:</span>
                              <span className={`font-mono ${isOverdue ? 'text-rose-400 font-bold' : 'text-slate-200'}`}>
                                {formatDateBR(proj.deadline)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Valor:</span>
                              <span className="font-mono font-semibold text-emerald-400">
                                {proj.value ? formatCurrencyBRL(proj.value) : 'Sob consulta'}
                              </span>
                            </div>
                          </div>

                          {/* Seletor rápido de mudança de etapa */}
                          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase text-slate-500 font-semibold">Mover etapa:</span>
                            <select
                              value={proj.stageId || stageObject.id}
                              onChange={(e) => handleMoveProjectStage(proj, e.target.value)}
                              className="bg-[#0B1221] border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-400"
                            >
                              {activePipeStages.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {st.nome}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
          {activePipeId && activePipeStages.length === 0 && (
            <div className="w-full rounded-2xl border border-dashed border-slate-700 bg-[#0B1221] p-8 text-center">
              <p className="text-sm font-semibold text-white">Este pipe ainda não tem colunas.</p>
              <p className="text-xs text-slate-400 mt-1">Abra “Gerenciar Pipes e Colunas” para adicionar as etapas do fluxo.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ==========================================
  // 3. MÓDULO: AGENDA
  // ==========================================
  const [agendaViewMode, setAgendaViewMode] = useState('calendario'); // 'calendario' | 'lista'
  const [selectedCalendarDay, setSelectedCalendarDay] = useState('2026-03-01');
  const [calendarCursor, setCalendarCursor] = useState({ year: 2026, month: 2 });

  useEffect(() => {
    const today = getTodayISO();
    setSelectedCalendarDay(today);
    const now = new Date();
    setCalendarCursor({ year: now.getFullYear(), month: now.getMonth() });
  }, []);
  const [appointmentModal, setAppointmentModal] = useState({ open: false, mode: 'create', data: null });

  const shiftCalendarMonth = (delta) => {
    setCalendarCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const goToCalendarToday = () => {
    const now = new Date();
    setCalendarCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedCalendarDay(getTodayISO());
  };

  const openAppointmentModal = (mode, item = null) => {
    if (mode === 'create' && !canDo('agenda', 'create')) {
      addToast('Sem permissão para agendar compromissos.', 'error');
      return;
    }
    if (mode === 'edit' && !canDo('agenda', 'edit')) {
      addToast('Sem permissão para editar compromissos.', 'error');
      return;
    }
    setAppointmentModal({
      open: true,
      mode,
      data: item
        ? { ...item }
        : {
            id: '',
            title: '',
            description: '',
            date: selectedCalendarDay || TODAY_ISO,
            time: '10:00',
            projectId: projects[0]?.id || '',
            companyId: companies[0]?.id || '',
            userId: currentUser?.id || users[0]?.id || ''
          }
    });
  };

  const handleSaveAppointment = async (e) => {
    e.preventDefault();
    const d = appointmentModal.data;
    if (!d.title.trim() || !d.date || !d.time) {
      addToast('Informe título, data e horário do compromisso.', 'error');
      return;
    }
    const payload = {
      title: d.title.trim(),
      description: d.description || '',
      date: d.date,
      time: d.time,
      projectId: d.projectId || null,
      companyId: d.companyId || null,
      userId: d.userId || currentUser?.id || null
    };
    setLoadingAction('saveAppointment');
    try {
      if (appointmentModal.mode === 'create') {
        const data = await apiFetch('/api/agenda', { method: 'POST', body: payload });
        setAppointments((prev) => [...prev, data.appointment]);
        addToast('Compromisso registrado na agenda!', 'success');
      } else {
        const data = await apiFetch(`/api/agenda/${d.id}`, { method: 'PUT', body: payload });
        setAppointments((prev) => prev.map((a) => (a.id === d.id ? data.appointment : a)));
        addToast('Compromisso atualizado!', 'success');
      }
      setAppointmentModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar o compromisso.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDeleteAppointment = async (ev, successMessage = 'Compromisso removido.') => {
    try {
      await apiFetch(`/api/agenda/${ev.id}`, { method: 'DELETE' });
      setAppointments((prev) => prev.filter((a) => a.id !== ev.id));
      addToast(successMessage, 'info');
    } catch (err) {
      handleApiError(err, 'Erro ao excluir o compromisso.');
    }
  };

  const renderAgenda = () => {
    // Geração dinâmica dos dias do mês/ano navegado (com recuo do dia da semana inicial)
    const { year: calYear, month: calMonth } = calendarCursor;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const leadingBlanks = new Date(calYear, calMonth, 1).getDay();
    const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
    const daysInCurrentMonth = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = String(i + 1).padStart(2, '0');
      return `${monthPrefix}-${dayNum}`;
    });

    const appointmentsOnSelectedDay = appointments.filter((a) => a.date === selectedCalendarDay);

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Agenda de Compromissos</h1>
            <p className="text-xs text-slate-400">
              Reuniões técnicas, dailies, homologações e alinhamentos vinculados a clientes e projetos.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-[#060A12] p-1 rounded-xl border border-slate-800 flex items-center">
              <button
                onClick={() => setAgendaViewMode('calendario')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  agendaViewMode === 'calendario'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" /> Calendário
              </button>
              <button
                onClick={() => setAgendaViewMode('lista')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  agendaViewMode === 'lista'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" /> Lista
              </button>
            </div>
            <button
              onClick={() => openAppointmentModal('create')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" /> Novo Compromisso
            </button>
          </div>
        </div>

        {agendaViewMode === 'calendario' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Grade de Calendário Mensal */}
            <div className="lg:col-span-2 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4 gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shiftCalendarMonth(-1)}
                    className="p-1.5 rounded-lg bg-[#060A12] border border-slate-800 text-slate-300 hover:text-cyan-300"
                    title="Mês anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <h2 className="text-base font-bold text-white min-w-[150px] text-center">
                    {MONTH_NAMES_PT[calMonth]} de {calYear}
                  </h2>
                  <button
                    type="button"
                    onClick={() => shiftCalendarMonth(1)}
                    className="p-1.5 rounded-lg bg-[#060A12] border border-slate-800 text-slate-300 hover:text-cyan-300"
                    title="Próximo mês"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goToCalendarToday}
                    className="ml-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300"
                  >
                    Hoje
                  </button>
                </div>
                <span className="text-xs text-cyan-400 hidden sm:inline">Clique em um dia para filtrar</span>
              </div>
              <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase text-slate-400 mb-2">
                <div>Dom</div>
                <div>Seg</div>
                <div>Ter</div>
                <div>Qua</div>
                <div>Qui</div>
                <div>Sex</div>
                <div>Sáb</div>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: leadingBlanks }, (_, i) => (
                  <div key={`blank-${i}`} className="min-h-[72px]" />
                ))}
                {daysInCurrentMonth.map((iso) => {
                  const dayEvents = appointments.filter((a) => a.date === iso);
                  const isSelected = selectedCalendarDay === iso;
                  const isToday = iso === TODAY_ISO;
                  return (
                    <button
                      type="button"
                      key={iso}
                      onClick={() => setSelectedCalendarDay(iso)}
                      className={`min-h-[72px] p-2 rounded-xl border text-left transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-500/10'
                          : 'bg-[#060A12] border-slate-800/90 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-xs font-bold ${
                            isToday
                              ? 'px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950'
                              : isSelected
                              ? 'text-cyan-300'
                              : 'text-slate-300'
                          }`}
                        >
                          {iso.split('-')[2]}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        )}
                      </div>
                      <div className="space-y-1 mt-1 w-full">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-cyan-200 truncate"
                          >
                            {ev.time} {ev.title}
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Painel lateral do dia selecionado */}
            <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div>
                    <span className="text-xs uppercase text-cyan-400 font-semibold">Agenda do Dia</span>
                    <h3 className="text-lg font-bold text-white">{formatDateBR(selectedCalendarDay)}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-200">
                    {appointmentsOnSelectedDay.length} item(ns)
                  </span>
                </div>

                {appointmentsOnSelectedDay.length === 0 ? (
                  <div className="p-8 text-center bg-[#060A12] rounded-xl border border-dashed border-slate-800">
                    <p className="text-xs text-slate-400">Nenhum compromisso agendado para esta data.</p>
                    <button
                      onClick={() => openAppointmentModal('create')}
                      className="mt-3 text-xs font-semibold text-cyan-400 hover:underline"
                    >
                      + Cadastrar compromisso neste dia
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {appointmentsOnSelectedDay.map((ev) => (
                      <div key={ev.id} className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold">
                            {ev.time}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openAppointmentModal('edit', ev)}
                              className="p-1 text-slate-400 hover:text-cyan-400"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (!canDo('agenda', 'delete')) {
                                  addToast('Sem permissão para excluir compromissos.', 'error');
                                  return;
                                }
                                askConfirmation({
                                  title: 'Excluir compromisso?',
                                  description: `Deseja remover "${ev.title}" da agenda?`,
                                  onConfirm: () => handleDeleteAppointment(ev, 'Compromisso removido.')
                                });
                              }}
                              className="p-1 text-slate-400 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-white">{ev.title}</p>
                        <p className="text-xs text-slate-400">{ev.description}</p>
                        <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-300 space-y-0.5">
                          <p><strong className="text-slate-500">Projeto:</strong> {getProjectName(ev.projectId)}</p>
                          <p><strong className="text-slate-500">Cliente:</strong> {getCompanyName(ev.companyId)}</p>
                          <p><strong className="text-slate-500">Responsável:</strong> {getUserName(ev.userId)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Visão em Lista */
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#060A12] border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-3.5 px-4">Data & Hora</th>
                    <th className="py-3.5 px-4">Compromisso</th>
                    <th className="py-3.5 px-4">Projeto Relacionado</th>
                    <th className="py-3.5 px-4">Cliente / Empresa</th>
                    <th className="py-3.5 px-4">Responsável</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {appointments.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4 font-mono text-cyan-300 whitespace-nowrap">
                        {formatDateBR(ev.date)} às {ev.time}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{ev.title}</p>
                        <p className="text-slate-400 text-[11px]">{ev.description}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200">{getProjectName(ev.projectId)}</td>
                      <td className="py-3.5 px-4 text-slate-300">{getCompanyName(ev.companyId)}</td>
                      <td className="py-3.5 px-4 text-emerald-400 font-medium">{getUserName(ev.userId)}</td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openAppointmentModal('edit', ev)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (!canDo('agenda', 'delete')) {
                              addToast('Sem permissão para excluir compromissos.', 'error');
                              return;
                            }
                            askConfirmation({
                              title: 'Excluir compromisso?',
                              description: `Deseja excluir "${ev.title}"?`,
                              onConfirm: () => handleDeleteAppointment(ev, 'Compromisso excluído.')
                            });
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    );
  };

  // ==========================================
  // 3.5 MÓDULO: TASKS (TAREFAS DA EQUIPE)
  // ==========================================
  const [taskSearch, setTaskSearch] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('todos');
  const [taskModal, setTaskModal] = useState({ open: false, mode: 'create', data: null });

  const openTaskModal = (mode, item = null) => {
    if (mode === 'create' && !canDo('tasks', 'create')) {
      addToast('Sem permissão para criar tasks.', 'error');
      return;
    }
    if (mode === 'edit' && !canDo('tasks', 'edit')) {
      addToast('Sem permissão para editar tasks.', 'error');
      return;
    }
    setTaskModal({
      open: true,
      mode,
      data: item
        ? { ...item }
        : {
            id: '',
            userId: currentUser?.id || users[0]?.id || '',
            description: '',
            date: TODAY_ISO,
            time: '09:00',
            priority: 'Média',
            notes: '',
            status: 'pendente'
          }
    });
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    const d = taskModal.data;
    if (!d.description.trim() || !d.userId || !d.date || !d.time) {
      addToast('Preencha responsável, descrição, data e hora da task.', 'error');
      return;
    }
    const payload = {
      userId: d.userId,
      description: d.description.trim(),
      date: d.date,
      time: d.time,
      priority: d.priority,
      notes: d.notes || '',
      status: d.status
    };
    setLoadingAction('saveTask');
    try {
      if (taskModal.mode === 'create') {
        const data = await apiFetch('/api/tasks', { method: 'POST', body: payload });
        setTasks((prev) => [data.task, ...prev]);
        addToast('Task cadastrada com sucesso!', 'success');
      } else {
        const data = await apiFetch(`/api/tasks/${d.id}`, { method: 'PUT', body: payload });
        setTasks((prev) => prev.map((t) => (t.id === d.id ? data.task : t)));
        addToast('Task atualizada com sucesso!', 'success');
      }
      setTaskModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar a task.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleChangeTaskStatus = async (task, nextStatus) => {
    if (!canDo('tasks', 'edit')) {
      addToast('Sem permissão para alterar o status de tasks.', 'error');
      return;
    }
    try {
      const data = await apiFetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: { status: nextStatus }
      });
      setTasks((prev) => prev.map((item) => (item.id === task.id ? data.task : item)));
      addToast('Status da task atualizado!', 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao atualizar o status da task.');
    }
  };

  const handleDeleteTask = async (task) => {
    try {
      await apiFetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
      addToast('Task excluída.', 'info');
    } catch (err) {
      handleApiError(err, 'Erro ao excluir a task.');
    }
  };

  const renderTasks = () => {
    const filteredTasks = tasks.filter((t) => {
      if (taskStatusFilter !== 'todos' && t.status !== taskStatusFilter) return false;
      if (!taskSearch.trim()) return true;
      const q = taskSearch.toLowerCase();
      return (
        t.description.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        getUserName(t.userId).toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Tasks Operacionais</h1>
            <p className="text-xs text-slate-400">
              Controle de atividades, responsáveis, prioridades, prazos e status de execução.
            </p>
          </div>
          <button
            onClick={() => openTaskModal('create')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Nova Task
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
              placeholder="Pesquisar por descrição, observação ou responsável..."
              className="w-full bg-[#060A12] border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'todos', label: 'Todas' },
              { id: 'pendente', label: 'Pendente' },
              { id: 'em andamento', label: 'Em andamento' },
              { id: 'concluido', label: 'Concluído' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setTaskStatusFilter(st.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold ${
                  taskStatusFilter === st.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-[#060A12] text-slate-400 border border-slate-800'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#060A12] border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-3.5 px-4">Data & Hora</th>
                  <th className="py-3.5 px-4">Descrição & Observação</th>
                  <th className="py-3.5 px-4">Responsável</th>
                  <th className="py-3.5 px-4">Prioridade</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Nenhuma task encontrada para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4 font-mono text-cyan-300 whitespace-nowrap">
                        {formatDateBR(task.date)} às {task.time}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{task.description}</p>
                        {task.notes && <p className="text-[11px] text-slate-400 mt-0.5">{task.notes}</p>}
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 font-medium">
                        {getUserName(task.userId)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            task.priority === 'Alta' || task.priority === 'Urgente'
                              ? 'bg-rose-500/20 text-rose-300'
                              : task.priority === 'Média'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={task.status}
                          onChange={(e) => handleChangeTaskStatus(task, e.target.value)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase border focus:outline-none ${
                            task.status === 'concluido'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : task.status === 'em andamento'
                              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          <option value="pendente" className="bg-[#0B1221] text-slate-200">
                            Pendente
                          </option>
                          <option value="em andamento" className="bg-[#0B1221] text-slate-200">
                            Em andamento
                          </option>
                          <option value="concluido" className="bg-[#0B1221] text-slate-200">
                            Concluído
                          </option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openTaskModal('edit', task)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (!canDo('tasks', 'delete')) {
                              addToast('Sem permissão para excluir tasks.', 'error');
                              return;
                            }
                            askConfirmation({
                              title: 'Excluir Task?',
                              description: `Deseja remover a task "${task.description}"?`,
                              onConfirm: () => handleDeleteTask(task)
                            });
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // 4. MÓDULO: EMPRESAS (CLIENTES E FORNECEDORES)
  // ==========================================
  const [companySearch, setCompanySearch] = useState('');
  const [companyTypeFilter, setCompanyTypeFilter] = useState('todos');
  const [companyModal, setCompanyModal] = useState({ open: false, mode: 'create', data: null });
  const [cepStatusMessage, setCepStatusMessage] = useState('');
  const [newIndustryName, setNewIndustryName] = useState('');
  const [newResponsibleInput, setNewResponsibleInput] = useState('');
  const [newProductTypeInput, setNewProductTypeInput] = useState('Sistema');
  const [newProductDescInput, setNewProductDescInput] = useState('');

  const openCompanyModal = (mode, comp = null) => {
    if (mode === 'create' && !canDo('empresas', 'create')) {
      addToast('Sem permissão para cadastrar empresas.', 'error');
      return;
    }
    if (mode === 'edit' && !canDo('empresas', 'edit')) {
      addToast('Sem permissão para editar empresas.', 'error');
      return;
    }
    setCepStatusMessage('');
    setNewResponsibleInput('');
    setNewProductTypeInput('Sistema');
    setNewProductDescInput('');
    setCompanyModal({
      open: true,
      mode,
      data: comp
        ? {
            ...comp,
            initialPassword: '',
            responsibles:
              Array.isArray(comp.responsibles) && comp.responsibles.length > 0
                ? [...comp.responsibles]
                : comp.responsibleName
                ? [comp.responsibleName]
                : [''],
            linkedProducts: Array.isArray(comp.linkedProducts) ? [...comp.linkedProducts] : []
          }
        : {
            id: '',
            personType: 'CNPJ',
            document: '',
            name: '',
            tradeName: '',
            cep: '',
            street: '',
            city: '',
            state: '',
            industry: industries[0] || '',
            responsibleName: '',
            responsibles: [''],
            linkedProducts: [],
            email: '',
            initialPassword: '',
            hasSavedPassword: false,
            phone: '',
            slug: '',
            pixKey: '',
            defaultExpenseCategory: '',
            registrationType: 'Cliente',
            acquiredByType: 'user',
            acquiredByUserId: users[0]?.id || '',
            acquiredByExternalName: ''
          }
    });
  };

  const handleCepLookup = async (rawCep) => {
    const formatted = formatCEP(rawCep);
    const digits = formatted.replace(/\D/g, '');
    setCompanyModal((prev) => ({
      ...prev,
      data: { ...prev.data, cep: formatted }
    }));

    if (digits.length === 8) {
      setCepStatusMessage('Consultando CEP automaticamente...');
      try {
        const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        const json = await res.json();
        if (!json.erro) {
          setCompanyModal((prev) => ({
            ...prev,
            data: {
              ...prev.data,
              street: json.logradouro || prev.data.street,
              city: json.localidade || prev.data.city,
              state: json.uf || prev.data.state
            }
          }));
          setCepStatusMessage('Endereço preenchido via consulta automática de CEP.');
        } else {
          setCepStatusMessage('CEP não encontrado. Preencha o endereço manualmente abaixo.');
        }
      } catch {
        setCepStatusMessage('Consulta de CEP offline ou indisponível. Preenchimento manual habilitado.');
      }
    }
  };

  const handleDocumentLookup = async (rawDocument) => {
    const digits = String(rawDocument || '').replace(/\D/g, '');
    setCompanyModal((prev) => ({ ...prev, data: { ...prev.data, document: formatCNPJ(rawDocument) } }));
    if (companyModal.data.personType !== 'CNPJ' || digits.length !== 14) return;
    setCepStatusMessage('Consultando dados públicos do CNPJ...');
    try {
      const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digits}`);
      if (!response.ok) throw new Error('Consulta indisponível');
      const data = await response.json();
      setCompanyModal((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          name: prev.data.name || data.razao_social || '',
          tradeName: data.nome_fantasia || prev.data.tradeName,
          cep: data.cep ? formatCEP(data.cep) : prev.data.cep,
          street: [data.logradouro, data.numero, data.complemento].filter(Boolean).join(', ') || prev.data.street,
          city: data.municipio || prev.data.city,
          state: data.uf || prev.data.state,
          phone: prev.data.phone || formatPhone(data.ddd_telefone_1 || '')
        }
      }));
      setCepStatusMessage('Dados públicos do CNPJ preenchidos. Revise antes de salvar.');
    } catch {
      setCepStatusMessage('Consulta automática indisponível. Você pode preencher os dados manualmente.');
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    const d = companyModal.data;
    const cleanedResponsibles = (d.responsibles || []).map((r) => r.trim()).filter(Boolean);
    const primaryResponsible = cleanedResponsibles[0] || d.responsibleName || '';
    if (!d.name.trim() || !primaryResponsible || (!d.phone?.trim() && !d.email?.trim())) {
      addToast('Informe o nome da empresa e o responsável principal com WhatsApp ou e-mail.', 'error');
      return;
    }

    const payload = {
      ...d,
      responsibleName: primaryResponsible,
      responsibles: cleanedResponsibles.length > 0 ? cleanedResponsibles : primaryResponsible ? [primaryResponsible] : [],
      linkedProducts: d.linkedProducts || [],
      slug: d.slug || createSlug(d.tradeName || d.name),
      hasSavedPassword: d.hasSavedPassword || Boolean(d.initialPassword)
    };
setLoadingAction('saveCompany');
    try {
      if (companyModal.mode === 'create') {
        const res = await apiFetch('/api/empresas', {
          method: 'POST',
          body: payload
        });
        const createdComp = res?.company || { ...payload, id: 'c_' + Date.now() };
        delete createdComp.initialPassword;
        setCompanies((prev) => [createdComp, ...prev]);
        if (quickCompanyFromProject) {
          setProjectModal((prev) => ({ ...prev, data: { ...prev.data, companyId: createdComp.id } }));
          setProjectFormDirty(true);
        }
        if (res?.industryName && !industries.includes(res.industryName)) {
          setIndustries((prev) => [...prev, res.industryName]);
        }
        addToast('Empresa cadastrada com sucesso!', 'success');
      } else {
        const res = await apiFetch(`/api/empresas/${payload.id}`, {
          method: 'PUT',
          body: payload
        });
        const updatedComp = res?.company || payload;
        delete updatedComp.initialPassword;
        setCompanies((prev) => prev.map((c) => (c.id === updatedComp.id ? updatedComp : c)));
        if (res?.industryName && !industries.includes(res.industryName)) {
          setIndustries((prev) => [...prev, res.industryName]);
        }
        addToast('Cadastro da empresa atualizado!', 'success');
      }
      setCompanyModal({ open: false, mode: 'create', data: null });
      setQuickCompanyFromProject(false);
    } catch (err) {
      handleApiError(err, 'Erro ao salvar empresa.');
    } finally {
      setLoadingAction(null);
    }
  };

  const renderEmpresas = () => {
    const filtered = companies.filter((c) => {
      if (companyTypeFilter !== 'todos' && c.registrationType !== companyTypeFilter && c.registrationType !== 'Ambos') {
        return false;
      }
      if (!companySearch.trim()) return true;
      const q = companySearch.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.tradeName && c.tradeName.toLowerCase().includes(q)) ||
        c.document.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Empresas (Clientes e Fornecedores)</h1>
            <p className="text-xs text-slate-400">
              Gestão unificada de clientes, parceiros e fornecedores com automação de categorias e chaves Pix.
            </p>
          </div>
          <button
            onClick={() => openCompanyModal('create')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Nova Empresa
          </button>
        </div>

        {/* Barra de Pesquisa e Filtros */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={companySearch}
              onChange={(e) => setCompanySearch(e.target.value)}
              placeholder="Pesquisar por Razão Social, Nome Fantasia, CPF/CNPJ ou ramo..."
              className="w-full bg-[#060A12] border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-center gap-2">
            {['todos', 'Cliente', 'Fornecedor'].map((t) => (
              <button
                key={t}
                onClick={() => setCompanyTypeFilter(t)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize ${
                  companyTypeFilter === t
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-[#060A12] text-slate-400 border border-slate-800'
                }`}
              >
                {t === 'todos' ? 'Todos' : t + 's'}
              </button>
            ))}
          </div>
        </div>

        {/* Tabela de Empresas */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#060A12] border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-3.5 px-4">Empresa / Documento</th>
                  <th className="py-3.5 px-4">Tipo & Ramo</th>
                  <th className="py-3.5 px-4">Responsável & Contato</th>
                  <th className="py-3.5 px-4">Origem Comercial</th>
                  <th className="py-3.5 px-4">Chave Pix / Slug</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filtered.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-800/30">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white">{comp.tradeName || comp.name}</p>
                      <p className="text-[11px] text-slate-400">{comp.name}</p>
                      <span className="inline-block mt-1 font-mono text-[11px] text-cyan-300">
                        {comp.personType}: {comp.document}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          comp.registrationType === 'Cliente'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : comp.registrationType === 'Fornecedor'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-cyan-500/15 text-cyan-300'
                        }`}
                      >
                        {comp.registrationType}
                      </span>
                      <p className="text-slate-300 mt-1">{comp.industry}</p>
                      {comp.linkedProducts && comp.linkedProducts.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {comp.linkedProducts.map((lp, idx) => (
                            <span
                              key={lp.id || idx}
                              className="px-1.5 py-0.5 rounded bg-[#060A12] border border-slate-800 text-[10px] text-cyan-300"
                            >
                              {lp.type}: {lp.description}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-200 font-medium">
                        {(comp.responsibles && comp.responsibles.length > 0
                          ? comp.responsibles
                          : [comp.responsibleName]
                        )
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                      <p className="text-slate-400">{comp.email}</p>
                      <p className="text-slate-400 font-mono">{comp.phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      {comp.acquiredByType === 'user' ? (
                        <span className="text-slate-200 flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                          {getUserName(comp.acquiredByUserId)}
                        </span>
                      ) : (
                        <span className="text-amber-300">
                          Externo: {comp.acquiredByExternalName}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-emerald-400 text-[11px]">Pix: {comp.pixKey || '-'}</p>
                      <p className="font-mono text-slate-500 text-[11px]">/{comp.slug}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openCompanyModal('edit', comp)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (!canDo('empresas', 'delete')) {
                            addToast('Sem permissão para excluir empresas.', 'error');
                            return;
                          }
                          askConfirmation({
                            title: 'Excluir Empresa?',
                            description: `Confirma a exclusão de "${comp.name}"?`,
                            onConfirm: async () => {
                              try {
                                await apiFetch(`/api/empresas/${comp.id}`, { method: 'DELETE' });
                                setCompanies((prev) => prev.filter((item) => item.id !== comp.id));
                                addToast('Empresa excluída com sucesso.', 'info');
                              } catch (err) {
                                handleApiError(err, 'Erro ao excluir empresa.');
                              }
                            }
                          });
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // 5. MÓDULO: USUÁRIOS DO SISTEMA E MATRIZ DE PERMISSÕES
  // ==========================================
  const [userModal, setUserModal] = useState({ open: false, mode: 'create', data: null });

  const createDefaultPermissions = () => {
    const obj = {};
    SYSTEM_MODULES.forEach((m) => {
      obj[m.id] = { access: true, create: false, edit: false, delete: false };
    });
    return obj;
  };

  const openUserModal = (mode, u = null) => {
    if (mode === 'create' && !canDo('usuarios', 'create')) {
      addToast('Você não tem permissão para incluir usuários.', 'error');
      return;
    }
    if (mode === 'edit' && !canDo('usuarios', 'edit')) {
      addToast('Você não tem permissão para editar usuários.', 'error');
      return;
    }
    setUserModal({
      open: true,
      mode,
      data: u
        ? JSON.parse(JSON.stringify({ ...u, passwordInput: '' }))
        : {
            id: '',
            name: '',
            username: '',
            email: '',
            passwordInput: '',
            hasSavedPassword: false,
            phone: '',
            cpf: '',
            role: '',
            permissions: createDefaultPermissions()
          }
    });
  };

  // Regra de validação: impede que um usuário tenha ações permitidas sem acesso ao módulo
  const togglePermissionCell = (modId, actionKey) => {
    setUserModal((prev) => {
      const perms = { ...prev.data.permissions };
      const currentMod = { ...perms[modId] };
      const nextVal = !currentMod[actionKey];

      if (actionKey === 'access' && !nextVal) {
        // Se desmarcar acesso ao menu, desmarca automaticamente Incluir, Editar e Deletar
        currentMod.access = false;
        currentMod.create = false;
        currentMod.edit = false;
        currentMod.delete = false;
      } else if (actionKey !== 'access' && nextVal) {
        // Se marcar Incluir, Editar ou Deletar, habilita automaticamente o Acesso ao módulo
        currentMod[actionKey] = true;
        currentMod.access = true;
      } else {
        currentMod[actionKey] = nextVal;
      }

      perms[modId] = currentMod;
      return {
        ...prev,
        data: { ...prev.data, permissions: perms }
      };
    });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    const d = userModal.data;
    if (!d.name.trim() || !d.username.trim() || !d.email.trim()) {
      addToast('Preencha Nome, Usuário e E-mail.', 'error');
      return;
    }
    const payload = {
      ...d,
      hasSavedPassword: d.hasSavedPassword || Boolean(d.passwordInput)
    };
setLoadingAction('saveUser');
    try {
      if (userModal.mode === 'create') {
        const res = await apiFetch('/api/usuarios', {
          method: 'POST',
          body: payload
        });
        const createdUser = res?.user || { ...payload, id: 'u_' + Date.now() };
        delete createdUser.passwordInput;
        setUsers((prev) => [...prev, createdUser]);
        addToast('Usuário cadastrado com sucesso!', 'success');
      } else {
        const res = await apiFetch(`/api/usuarios/${payload.id}`, {
          method: 'PUT',
          body: payload
        });
        const updatedUser = res?.user || payload;
        delete updatedUser.passwordInput;
        setUsers((prev) => prev.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
        if (currentUser?.id === updatedUser.id) {
          setCurrentUser((prev) => ({ ...prev, ...updatedUser }));
        }
        addToast('Permissões e dados do usuário atualizados!', 'success');
      }
      setUserModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar usuário.');
    } finally {
      setLoadingAction(null);
    }
  };

  const renderUsuarios = () => {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Usuários do Sistema & Permissões</h1>
            <p className="text-xs text-slate-400">
              Controle granular de acesso por módulo e ação (Acessar, Incluir, Editar e Deletar).
            </p>
          </div>
          <button
            onClick={() => openUserModal('create')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" /> Novo Usuário
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {users.map((u) => {
            const accessibleCount = Object.values(u.permissions || {}).filter((p) => p.access).length;
            return (
              <div
                key={u.id}
                className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                        {u.role}
                      </span>
                      <h3 className="text-base font-bold text-white mt-0.5">{u.name}</h3>
                      <p className="text-xs text-slate-400 font-mono">@{u.username} • {u.email}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Senha Criptografada
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded-xl bg-[#060A12] border border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">CPF</span>
                      <span className="font-mono text-slate-200">{u.cpf}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Contato</span>
                      <span className="font-mono text-slate-200">{u.phone}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs text-slate-400 mb-2">
                      Módulos liberados ({accessibleCount}/{SYSTEM_MODULES.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SYSTEM_MODULES.map((m) => {
                        const p = u.permissions?.[m.id];
                        if (!p?.access) return null;
                        return (
                          <span
                            key={m.id}
                            className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] text-slate-200 border border-slate-700"
                          >
                            {m.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => openUserModal('edit', u)}
                    className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5"
                  >
                    <Shield className="w-4 h-4" /> Configurar Matriz de Permissões
                  </button>
                  {u.id !== currentUser?.id && (
                    <button
                      onClick={() =>
                        askConfirmation({
                          title: 'Excluir Usuário?',
                          description: `Deseja remover o acesso de "${u.name}"?`,
                          onConfirm: async () => {
                            try {
                              await apiFetch(`/api/usuarios/${u.id}`, { method: 'DELETE' });
                              setUsers((prev) => prev.filter((item) => item.id !== u.id));
                              addToast('Usuário excluído.', 'info');
                            } catch (err) {
                              handleApiError(err, 'Erro ao excluir usuário.');
                            }
                          }
                        })
                      }
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ==========================================
  // 6. MÓDULO: FINANCEIRO (PAGAR, RECEBER, PARCELAS E CATEGORIAS)
  // ==========================================
  const [financeTab, setFinanceTab] = useState('receber'); // receber, pagar, lançamentos, caixa, contas e categorias
  const [finFilterSearch, setFinFilterSearch] = useState('');
  const [finFilterStatus, setFinFilterStatus] = useState('todos');
  const [finFilterMinVal, setFinFilterMinVal] = useState('');
  const [finFilterMaxVal, setFinFilterMaxVal] = useState('');
  const [financeModal, setFinanceModal] = useState({ open: false, mode: 'create', data: null });
  const [newCatInput, setNewCatInput] = useState('');
  const [newSubcatInputs, setNewSubcatInputs] = useState({});
  const [financeEditor, setFinanceEditor] = useState({ open: false, kind: 'category', categoryGroup: 'entrada', categoryId: '', itemId: '', data: { name: '' } });

  const openFinanceEditor = (kind, { categoryGroup = 'entrada', categoryId = '', item = null } = {}) => {
    setFinanceEditor({ open: true, kind, categoryGroup, categoryId, itemId: item?.id || '', data: { name: item?.name || '' } });
  };

  const saveFinanceEditor = async (e) => {
    e.preventDefault();
    const name = financeEditor.data.name.trim();
    if (!name) return addToast('Informe um nome para salvar.', 'error');
    const body = financeEditor.kind === 'category'
      ? { action: 'update_category', categoryId: financeEditor.itemId, name }
      : { action: 'update_subcategory', categoryId: financeEditor.categoryId, subcategoryId: financeEditor.itemId, name };
    setLoadingAction('saveFinanceEditor');
    try {
      const result = await apiFetch('/api/financeiro/categorias', { method: 'PATCH', body });
      if (financeEditor.kind === 'category') {
        setCategories((previous) => ({ ...previous, [financeEditor.categoryGroup]: previous[financeEditor.categoryGroup].map((cat) => cat.id === financeEditor.itemId ? { ...cat, name: result.category.nome } : cat) }));
        setFinances((previous) => previous.map((item) => item.categoryId === financeEditor.itemId ? { ...item, category: name } : item));
      } else {
        const catId = financeEditor.categoryId;
        const oldName = categories[financeEditor.categoryGroup].find((cat) => cat.id === catId)?.subcategoryItems?.find((sub) => sub.id === financeEditor.itemId)?.name;
        setCategories((previous) => ({ ...previous, [financeEditor.categoryGroup]: previous[financeEditor.categoryGroup].map((cat) => cat.id !== catId ? cat : { ...cat, subcategories: cat.subcategories.map((sub) => sub === oldName ? name : sub), subcategoryItems: (cat.subcategoryItems || []).map((sub) => sub.id === financeEditor.itemId ? { ...sub, name } : sub) }) }));
        setFinances((previous) => previous.map((item) => item.subcategoryId === financeEditor.itemId ? { ...item, subcategory: name } : item));
      }
      setFinanceEditor((previous) => ({ ...previous, open: false }));
      addToast('Alteração salva.', 'success');
    } catch (err) { handleApiError(err, 'Erro ao atualizar categoria.'); }
    finally { setLoadingAction(null); }
  };

  const deleteFinanceTaxonomyItem = (kind, categoryGroup, category, item = null) => {
    const isSubcategory = kind === 'subcategory';
    const name = item?.name || category.name;
    askConfirmation({
      title: `Remover ${isSubcategory ? 'subcategoria' : 'categoria'}?`,
      description: `Confirma a remoção de “${name}”? Itens vinculados a lançamentos não podem ser removidos.`,
      confirmLabel: 'Remover',
      onConfirm: async () => {
        try {
          await apiFetch('/api/financeiro/categorias', { method: 'DELETE', body: { kind: isSubcategory ? 'subcategory' : 'category', categoryId: category.id, subcategoryId: item?.id } });
          if (isSubcategory) {
            setCategories((previous) => ({ ...previous, [categoryGroup]: previous[categoryGroup].map((cat) => cat.id !== category.id ? cat : { ...cat, subcategories: cat.subcategories.filter((sub) => sub !== item.name), subcategoryItems: (cat.subcategoryItems || []).filter((sub) => sub.id !== item.id) }) }));
          } else {
            setCategories((previous) => ({ ...previous, [categoryGroup]: previous[categoryGroup].filter((cat) => cat.id !== category.id) }));
          }
          addToast('Item removido.', 'success');
        } catch (err) { handleApiError(err, 'Não foi possível remover. Verifique se há lançamentos vinculados.'); }
      }
    });
  };

  const accountBalance = (account) => finances
    .filter((item) => item.status === 'pago' && item.accountId === account.id)
    .reduce((total, item) => total + (item.type === 'receber' ? Number(item.value) : -Number(item.value)), Number(account.openingBalance) || 0);
  const totalCashBalance = accounts.reduce((total, account) => total + accountBalance(account), 0);

  const openFinanceModal = (type, item = null) => {
    const catList = type === 'receber' ? categories.entrada : categories.saida;
    const defaultCat = catList[0]?.name || '';
    const defaultSub = catList[0]?.subcategories?.[0] || '';

    setFinanceModal({
      open: true,
      mode: item ? 'edit' : 'create',
      data: item
        ? {
            ...item,
            accountId: item.accountId || '',
            generateInstallments: false,
            installmentCount: 2,
            installmentRule: '30dias',
            customInterval: 10,
            customUnit: 'dias',
            specificDates: []
          }
        : {
            id: '',
            type,
            category: defaultCat,
            subcategory: defaultSub,
            companyId: companies[0]?.id || '',
            accountId: accounts[0]?.id || '',
            description: '',
            notes: '',
            value: 0,
            dueDate: TODAY_ISO,
            status: 'pendente',
            generateInstallments: false,
            installmentCount: 3,
            installmentRule: '15dias', // 'especifica' | '7dias' | '15dias' | 'personalizada'
            customInterval: 1,
            customUnit: 'meses', // 'dias' | 'meses'
            specificDates: [TODAY_ISO, addDays(TODAY_ISO, 15), addDays(TODAY_ISO, 30)]
          }
    });
  };

  // Cálculo automático da prévia de parcelas antes de salvar
  const previewInstallments = useMemo(() => {
    const d = financeModal.data;
    if (!d || !d.generateInstallments) return [];
    const count = Math.max(2, Math.min(24, Number(d.installmentCount) || 2));
    const total = Number(d.value) || 0;
    const basePart = Math.floor((total / count) * 100) / 100;
    const remainder = Number((total - basePart * count).toFixed(2));

    return Array.from({ length: count }, (_, idx) => {
      let due = d.dueDate || TODAY_ISO;
      if (d.installmentRule === '7dias') {
        due = addDays(d.dueDate || TODAY_ISO, idx * 7);
      } else if (d.installmentRule === '15dias') {
        due = addDays(d.dueDate || TODAY_ISO, idx * 15);
      } else if (d.installmentRule === 'personalizada') {
        const step = Math.max(1, Number(d.customInterval) || 1) * idx;
        due = d.customUnit === 'meses' ? addMonths(d.dueDate || TODAY_ISO, step) : addDays(d.dueDate || TODAY_ISO, step);
      } else if (d.installmentRule === 'especifica') {
        due = d.specificDates?.[idx] || addDays(d.dueDate || TODAY_ISO, idx * 30);
      }

      const val = idx === 0 ? Number((basePart + remainder).toFixed(2)) : basePart;
      return {
        number: idx + 1,
        total: count,
        dueDate: due,
        value: val,
        description: `${d.description || 'Lançamento'} (Parcela ${idx + 1}/${count})`
      };
    });
  }, [financeModal.data]);

  const handleSaveFinance = async (e) => {
    e.preventDefault();
    const d = financeModal.data;
    if (!d.description.trim() || !d.companyId || d.value <= 0 || (d.status === 'pago' && !d.accountId)) {
      addToast(d.status === 'pago' && !d.accountId ? 'Selecione a conta corrente usada na baixa.' : 'Informe a empresa relacionada, a descrição e um valor maior que R$ 0,00.', 'error');
      return;
    }
setLoadingAction('saveFinance');
    try {
      if (financeModal.mode === 'create' && d.generateInstallments && previewInstallments.length > 1) {
        const res = await apiFetch('/api/financeiro', {
          method: 'POST',
          body: {
            ...d,
            generateInstallments: true,
            installments: previewInstallments
          }
        });
        const createdList = Array.isArray(res?.finances)
          ? res.finances
          : previewInstallments.map((inst, i) => ({
              id: `fin_${Date.now()}_${i}`,
              type: d.type,
              category: d.category,
              subcategory: d.subcategory,
              companyId: d.companyId,
              description: inst.description,
              notes: d.notes,
              value: inst.value,
              dueDate: inst.dueDate,
              status: d.status
            }));
        setFinances((prev) => [...createdList, ...prev]);
        addToast(`${createdList.length} parcelas geradas e lançadas com sucesso!`, 'success');
      } else if (financeModal.mode === 'create') {
        const res = await apiFetch('/api/financeiro', {
          method: 'POST',
          body: d
        });
        const createdFin = res?.finance || {
          id: 'fin_' + Date.now(),
          type: d.type,
          category: d.category,
          subcategory: d.subcategory,
          companyId: d.companyId,
          description: d.description,
          notes: d.notes,
          value: d.value,
          dueDate: d.dueDate,
          status: d.status
        };
        setFinances((prev) => [createdFin, ...prev]);
        addToast('Lançamento financeiro registrado!', 'success');
      } else {
        const res = await apiFetch(`/api/financeiro/${d.id}`, {
          method: 'PUT',
          body: d
        });
        const updatedFin = res?.finance || d;
        setFinances((prev) => prev.map((f) => (f.id === updatedFin.id ? updatedFin : f)));
        addToast('Lançamento atualizado!', 'success');
      }
      setFinanceModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar lançamento financeiro.');
    } finally {
      setLoadingAction(null);
    }
  };

  const renderFinanceiro = () => {
    const isEntryOrOutTab = ['receber', 'pagar', 'lancamentos'].includes(financeTab);
    const openReceivables = finances.filter((item) => item.type === 'receber' && !['pago', 'cancelado'].includes(item.status)).reduce((sum, item) => sum + Number(item.value || 0), 0);
    const openPayables = finances.filter((item) => item.type === 'pagar' && !['pago', 'cancelado'].includes(item.status)).reduce((sum, item) => sum + Number(item.value || 0), 0);
    const overdueCount = finances.filter((item) => item.status === 'vencido').length;
    const categoryStats = Object.values(finances.filter((item) => item.status !== 'cancelado').reduce((result, item) => {
      const key = `${item.type}:${item.category || 'Sem categoria'}`;
      result[key] ||= { name: item.category || 'Sem categoria', type: item.type, count: 0, value: 0 };
      result[key].count += 1;
      result[key].value += Number(item.value || 0);
      return result;
    }, {}));
    const incomingCategoryStats = categoryStats.filter((item) => item.type === 'receber').sort((a, b) => b.value - a.value);
    const outgoingCategoryStats = categoryStats.filter((item) => item.type === 'pagar').sort((a, b) => b.value - a.value);
    const mostUsedCategories = [...categoryStats].sort((a, b) => b.count - a.count).slice(0, 6);
    const now = new Date();
    const monthlyCashFlow = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthMoves = finances.filter((item) => item.status === 'pago' && item.accountId && String(item.paidAt || '').slice(0, 7) === monthKey);
      return { label: date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), received: monthMoves.filter((item) => item.type === 'receber').reduce((sum, item) => sum + Number(item.value || 0), 0), paid: monthMoves.filter((item) => item.type === 'pagar').reduce((sum, item) => sum + Number(item.value || 0), 0) };
    });
    const maxCategoryValue = Math.max(1, ...incomingCategoryStats.slice(0, 6).map((item) => item.value), ...outgoingCategoryStats.slice(0, 6).map((item) => item.value));
    const maxMonthlyValue = Math.max(1, ...monthlyCashFlow.flatMap((item) => [item.received, item.paid]));
    const financePageTitle = ({ receber: 'Contas a receber', pagar: 'Contas a pagar', lancamentos: 'Lançamentos financeiros', caixa: 'Caixa real', contas: 'Contas correntes', cat_entrada: 'Categorias de entrada', cat_saida: 'Categorias de saída', relatorios: 'Relatórios financeiros' })[financeTab] || 'Financeiro';

    const filteredFinances = finances.filter((f) => {
      if (financeTab !== 'lancamentos' && f.type !== financeTab) return false;
      if (finFilterStatus !== 'todos' && f.status !== finFilterStatus) return false;
      if (finFilterMinVal !== '' && f.value < Number(finFilterMinVal)) return false;
      if (finFilterMaxVal !== '' && f.value > Number(finFilterMaxVal)) return false;
      if (finFilterSearch.trim()) {
        const q = finFilterSearch.toLowerCase();
        const matchDesc = f.description.toLowerCase().includes(q);
        const matchComp = getCompanyName(f.companyId).toLowerCase().includes(q);
        const matchCat = f.category.toLowerCase().includes(q);
        if (!matchDesc && !matchComp && !matchCat) return false;
      }
      return true;
    });

    const catGroupKey = financeTab === 'cat_entrada' ? 'entrada' : 'saida';

    return (
      <div className="space-y-5">
        <div className="relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-gradient-to-br from-[#101d33] via-[#0B1221] to-[#0B1221] border border-slate-800 rounded-3xl p-6 shadow-xl shadow-black/10">
          <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-[0.18em] text-cyan-300"><DollarSign className="w-3.5 h-3.5" /> Financeiro</div>
            <h1 className="text-2xl font-bold text-white mt-2">{financePageTitle}</h1>
            <p className="text-sm text-slate-400 mt-1">Organize obrigações, recebimentos e saldo real em um só lugar.</p>
          </div>
          <div className="relative flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#060A12]/70 px-4 py-3">
            <div className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-300"><Wallet className="w-5 h-5" /></div>
            <div><p className="text-[10px] uppercase tracking-wider text-slate-400">Caixa disponível</p><p className="text-lg font-bold font-mono text-emerald-300">{formatCurrencyBRL(totalCashBalance)}</p></div>
          </div>
          {financeTab === 'lancamentos' ? (
            <div className="flex gap-2">
              <button onClick={() => openFinanceModal('receber')} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white"><Plus className="w-4 h-4" /> Nova Entrada</button>
              <button onClick={() => openFinanceModal('pagar')} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-600 text-xs font-bold text-white"><Plus className="w-4 h-4" /> Nova Saída</button>
            </div>
          ) : isEntryOrOutTab && (
            <button
              onClick={() => openFinanceModal(financeTab === 'pagar' ? 'pagar' : 'receber')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" />
              {financeTab === 'pagar' ? 'Nova Conta a Pagar' : financeTab === 'receber' ? 'Nova Conta a Receber' : 'Novo Lançamento'}
            </button>
          )}
        </div>

        {/* Navegação do financeiro */}
        <div className="flex flex-wrap gap-2 bg-[#0B1221] p-2 rounded-2xl border border-slate-800/80">
          {[
            { id: 'receber', label: 'Contas a Receber' },
            { id: 'pagar', label: 'Contas a Pagar' },
            { id: 'lancamentos', label: 'Lançamentos' },
            { id: 'caixa', label: 'Caixa Real' },
            { id: 'contas', label: 'Contas Correntes' },
            { id: 'relatorios', label: 'Relatórios' },
            { id: 'cat_entrada', label: 'Categorias de Entrada' },
            { id: 'cat_saida', label: 'Categorias de Saída' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFinanceTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                financeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            { label: 'Saldo do caixa', value: formatCurrencyBRL(totalCashBalance), note: `${accounts.length} conta(s) corrente(s)`, icon: Wallet, color: 'text-cyan-300' },
            { label: 'A receber', value: formatCurrencyBRL(openReceivables), note: 'Em aberto ou vencido', icon: TrendingUp, color: 'text-emerald-300' },
            { label: 'A pagar', value: formatCurrencyBRL(openPayables), note: 'Em aberto ou vencido', icon: TrendingDown, color: 'text-rose-300' },
            { label: 'Em atraso', value: String(overdueCount), note: 'Lançamento(s) vencido(s)', icon: BarChart3, color: 'text-amber-300' }
          ].map((metric) => { const Icon = metric.icon; return <div key={metric.label} className="rounded-2xl border border-slate-800 bg-[#0B1221] px-4 py-4"><div className="flex items-center justify-between"><span className="text-xs text-slate-400">{metric.label}</span><Icon className={`w-4 h-4 ${metric.color}`} /></div><p className="mt-3 text-lg sm:text-xl font-bold text-white tracking-tight">{metric.value}</p><p className="mt-1 text-[11px] text-slate-500">{metric.note}</p></div>; })}
        </div>

        {isEntryOrOutTab ? (
          <>
            {/* Filtros de Lançamentos */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-4">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={finFilterSearch}
                  onChange={(e) => setFinFilterSearch(e.target.value)}
                  placeholder="Filtrar por descrição, empresa ou categoria..."
                  className="w-full bg-[#060A12] border border-slate-800 rounded-xl pl-10 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <select
                  value={finFilterStatus}
                  onChange={(e) => setFinFilterStatus(e.target.value)}
                  className="w-full bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="todos">Todas as Situações</option>
                  <option value="pendente">Pendente</option>
                  <option value="pago">{financeTab === 'receber' ? 'Recebido' : 'Pago'}</option>
                  <option value="vencido">Vencido</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Valor mín."
                  value={finFilterMinVal}
                  onChange={(e) => setFinFilterMinVal(e.target.value)}
                  className="w-1/2 bg-[#060A12] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  placeholder="Valor máx."
                  value={finFilterMaxVal}
                  onChange={(e) => setFinFilterMaxVal(e.target.value)}
                  className="w-1/2 bg-[#060A12] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Tabela de Lançamentos */}
            <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#060A12] border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                      <th className="py-3.5 px-4">Vencimento</th>
                      <th className="py-3.5 px-4">Descrição & Observações</th>
                      <th className="py-3.5 px-4">Empresa</th>
                      <th className="py-3.5 px-4">Categoria / Subcategoria</th>
                      <th className="py-3.5 px-4">Situação</th>
                      <th className="py-3.5 px-4 text-right">Valor (BRL)</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {filteredFinances.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/30">
                        <td className="py-3.5 px-4 font-mono text-slate-200 whitespace-nowrap">
                          {formatDateBR(item.dueDate)}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-white">{item.description}</p>
                          {item.notes && <p className="text-[11px] text-slate-400">{item.notes}</p>}
                        </td>
                        <td className="py-3.5 px-4 text-cyan-300 font-medium">
                          {getCompanyName(item.companyId)}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-slate-200">{item.category}</p>
                          <p className="text-[11px] text-slate-400">{item.subcategory}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              item.status === 'pago'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : item.status === 'vencido'
                                ? 'bg-rose-500/20 text-rose-300'
                                : item.status === 'cancelado'
                                ? 'bg-slate-700 text-slate-400'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {item.status === 'pago'
                              ? item.type === 'receber'
                                ? 'Recebido'
                                : 'Pago'
                              : item.status}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-bold whitespace-nowrap ${
                            item.type === 'receber' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {formatCurrencyBRL(item.value)}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => openFinanceModal(item.type, item)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              askConfirmation({
                                title: 'Excluir Lançamento?',
                                description: `Confirma a exclusão de "${item.description}"?`,
                                onConfirm: async () => {
                                  try {
                                    await apiFetch(`/api/financeiro/${item.id}`, { method: 'DELETE' });
                                    setFinances((prev) => prev.filter((f) => f.id !== item.id));
                                    addToast('Lançamento removido com sucesso.', 'info');
                                  } catch (err) {
                                    handleApiError(err, 'Erro ao excluir lançamento.');
                                  }
                                }
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : ['caixa', 'contas'].includes(financeTab) ? (
          <div className="space-y-4">
            {financeTab === 'contas' && (
              <form onSubmit={async (e) => {
                e.preventDefault();
                const d = accountModal.data;
                if (!d.name.trim()) return addToast('Informe o nome da conta corrente.', 'error');
                setLoadingAction('saveAccount');
                try {
                  const editing = accountModal.mode === 'edit';
                  const result = await apiFetch('/api/financeiro/contas', { method: editing ? 'PUT' : 'POST', body: editing ? { ...d, id: accountModal.data.id } : d });
                  setAccounts((prev) => editing ? prev.map((account) => account.id === result.account.id ? result.account : account) : [...prev, result.account]);
                  setAccountModal({ open: false, mode: 'create', data: { name: '', bank: '', branch: '', number: '', openingBalance: 0 } });
                  addToast(editing ? 'Conta corrente atualizada.' : 'Conta corrente cadastrada.', 'success');
                } catch (err) { handleApiError(err, 'Erro ao cadastrar conta corrente.'); }
                finally { setLoadingAction(null); }
              }} className="grid grid-cols-1 sm:grid-cols-6 gap-3 bg-[#0B1221] border border-slate-800 rounded-2xl p-4">
                <div className="sm:col-span-6 flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">{accountModal.mode === 'edit' ? 'Editar conta corrente' : 'Nova conta corrente'}</p>
                  {accountModal.mode === 'edit' && <button type="button" onClick={() => setAccountModal({ open: false, mode: 'create', data: { name: '', bank: '', branch: '', number: '', openingBalance: 0 } })} className="text-xs text-slate-400 hover:text-white">Cancelar edição</button>}
                </div>
                <input aria-label="Nome da conta" required placeholder="Nome da conta *" value={accountModal.data.name} onChange={(e) => setAccountModal((p) => ({ ...p, data: { ...p.data, name: e.target.value } }))} className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                <input aria-label="Banco" placeholder="Banco" value={accountModal.data.bank} onChange={(e) => setAccountModal((p) => ({ ...p, data: { ...p.data, bank: e.target.value } }))} className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                <input aria-label="Agência" placeholder="Agência" value={accountModal.data.branch} onChange={(e) => setAccountModal((p) => ({ ...p, data: { ...p.data, branch: e.target.value } }))} className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                <input aria-label="Número da conta" placeholder="Número da conta" value={accountModal.data.number} onChange={(e) => setAccountModal((p) => ({ ...p, data: { ...p.data, number: e.target.value } }))} className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                <input aria-label="Saldo inicial" type="number" step="0.01" placeholder="Saldo inicial" value={accountModal.data.openingBalance} onChange={(e) => setAccountModal((p) => ({ ...p, data: { ...p.data, openingBalance: Number(e.target.value) || 0 } }))} className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                <button disabled={loadingAction === 'saveAccount'} className="rounded-xl bg-cyan-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{accountModal.mode === 'edit' ? 'Salvar conta' : 'Adicionar conta'}</button>
              </form>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {accounts.map((account) => {
                const movements = finances.filter((f) => f.status === 'pago' && f.accountId === account.id);
                const balance = accountBalance(account);
                return <div key={account.id} className="bg-[#0B1221] border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3"><p className="text-xs uppercase tracking-wider text-cyan-300 font-bold">{account.name}</p><div className="flex gap-1">
                    {canDo('financeiro', 'edit') && <button type="button" title="Editar conta" onClick={() => setAccountModal({ open: true, mode: 'edit', data: { ...account } })} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"><Edit2 className="w-3.5 h-3.5" /></button>}
                    {canDo('financeiro', 'delete') && <button type="button" title="Excluir conta" onClick={() => askConfirmation({ title: 'Excluir conta corrente?', description: `Confirma excluir “${account.name}”? Contas com lançamentos vinculados não podem ser excluídas.`, confirmLabel: 'Excluir conta', onConfirm: async () => { try { await apiFetch(`/api/financeiro/contas?id=${encodeURIComponent(account.id)}`, { method: 'DELETE' }); setAccounts((previous) => previous.filter((item) => item.id !== account.id)); addToast('Conta removida.', 'success'); } catch (err) { handleApiError(err, 'Não foi possível remover a conta.'); } } })} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="w-3.5 h-3.5" /></button>}
                  </div></div>
                  <p className="text-sm text-slate-400 mt-1">{[account.bank, account.branch && `Ag. ${account.branch}`, account.number && `Conta ${account.number}`].filter(Boolean).join(' • ') || 'Conta corrente'}</p>
                  <p className="text-2xl font-bold font-mono text-emerald-300 mt-4">{formatCurrencyBRL(balance)}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Saldo inicial {formatCurrencyBRL(account.openingBalance)} · {movements.length} baixa(s)</p>
                </div>;
              })}
              {accounts.length === 0 && <p className="text-sm text-slate-400 p-5">Cadastre uma conta corrente para acompanhar o caixa real.</p>}
            </div>
            {financeTab === 'caixa' && <div className="bg-[#0B1221] border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs"><thead className="bg-[#060A12] text-slate-400 uppercase"><tr><th className="p-3">Data</th><th className="p-3">Conta</th><th className="p-3">Movimento</th><th className="p-3">Categoria</th><th className="p-3 text-right">Valor</th></tr></thead><tbody className="divide-y divide-slate-800">
                {finances.filter((f) => f.status === 'pago' && f.accountId).sort((a, b) => String(b.paidAt || '').localeCompare(String(a.paidAt || ''))).map((f) => <tr key={f.id}><td className="p-3">{formatDateBR(f.paidAt)}</td><td className="p-3">{accounts.find((a) => a.id === f.accountId)?.name || 'Conta'}</td><td className="p-3">{f.description}</td><td className="p-3">{f.category}{f.subcategory ? ` / ${f.subcategory}` : ''}</td><td className={`p-3 text-right font-mono ${f.type === 'receber' ? 'text-emerald-300' : 'text-rose-300'}`}>{f.type === 'receber' ? '+' : '−'}{formatCurrencyBRL(f.value)}</td></tr>)}
              </tbody></table>
            </div>}
          </div>
        ) : financeTab === 'relatorios' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-5">
                <div className="flex items-start justify-between"><div><h2 className="text-sm font-bold text-white">Categorias mais utilizadas</h2><p className="text-xs text-slate-400 mt-1">Lançamentos ativos por categoria</p></div><BarChart3 className="w-4 h-4 text-cyan-300" /></div>
                <div className="mt-5 space-y-4">
                  {mostUsedCategories.length ? mostUsedCategories.map((item) => { const max = Math.max(1, ...mostUsedCategories.map((entry) => entry.count)); return <div key={`${item.type}:${item.name}`}><div className="flex justify-between gap-3 text-xs"><span className="text-slate-200 truncate">{item.name} <span className="text-slate-500">· {item.type === 'receber' ? 'Entrada' : 'Saída'}</span></span><span className="text-slate-400 whitespace-nowrap">{item.count} uso(s)</span></div><div className="mt-1.5 h-2 rounded-full bg-[#060A12] overflow-hidden"><div className={`h-full rounded-full ${item.type === 'receber' ? 'bg-emerald-400' : 'bg-rose-400'}`} style={{ width: `${Math.max(4, item.count / max * 100)}%` }} /></div><p className="mt-1 text-[10px] text-slate-500">{formatCurrencyBRL(item.value)} em lançamentos</p></div>; }) : <p className="text-xs text-slate-500 py-8 text-center">Ainda não há lançamentos categorizados.</p>}
                </div>
              </section>
              <section className="rounded-2xl border border-slate-800 bg-[#0B1221] p-5">
                <div className="flex items-start justify-between"><div><h2 className="text-sm font-bold text-white">Fluxo de caixa por mês</h2><p className="text-xs text-slate-400 mt-1">Baixas realizadas e vinculadas a uma conta</p></div><TrendingUp className="w-4 h-4 text-emerald-300" /></div>
                <div className="mt-5 h-48 flex items-end justify-around gap-2 border-b border-slate-800 pb-2">
                  {monthlyCashFlow.map((month) => <div key={month.label + monthlyCashFlow.indexOf(month)} className="flex flex-1 h-full flex-col justify-end items-center gap-2"><div className="flex h-[85%] w-full items-end justify-center gap-1"><div title={`Entradas ${formatCurrencyBRL(month.received)}`} className="w-3 sm:w-5 max-w-[40%] rounded-t-md bg-emerald-400/80" style={{ height: `${Math.max(month.received ? 6 : 0, month.received / maxMonthlyValue * 100)}%` }} /><div title={`Saídas ${formatCurrencyBRL(month.paid)}`} className="w-3 sm:w-5 max-w-[40%] rounded-t-md bg-rose-400/80" style={{ height: `${Math.max(month.paid ? 6 : 0, month.paid / maxMonthlyValue * 100)}%` }} /></div><span className="text-[10px] capitalize text-slate-500">{month.label}</span></div>)}
                </div>
                <div className="mt-3 flex gap-4 text-[11px]"><span className="flex items-center gap-1.5 text-slate-400"><i className="w-2 h-2 rounded-full bg-emerald-400" />Entradas</span><span className="flex items-center gap-1.5 text-slate-400"><i className="w-2 h-2 rounded-full bg-rose-400" />Saídas</span></div>
              </section>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {[{ title: 'Maiores categorias de entrada', items: incomingCategoryStats, color: 'bg-emerald-400', tone: 'text-emerald-300' }, { title: 'Maiores categorias de saída', items: outgoingCategoryStats, color: 'bg-rose-400', tone: 'text-rose-300' }].map((chart) => <section key={chart.title} className="rounded-2xl border border-slate-800 bg-[#0B1221] p-5"><h2 className="text-sm font-bold text-white">{chart.title}</h2><p className="text-xs text-slate-400 mt-1">Ranking por valor lançado</p><div className="mt-5 space-y-3">{chart.items.slice(0, 6).length ? chart.items.slice(0, 6).map((item) => <div key={item.name}><div className="flex justify-between gap-3 text-xs mb-1.5"><span className="text-slate-300 truncate">{item.name}</span><span className={`${chart.tone} font-mono whitespace-nowrap`}>{formatCurrencyBRL(item.value)}</span></div><div className="h-2 rounded-full bg-[#060A12] overflow-hidden"><div className={`h-full rounded-full ${chart.color}`} style={{ width: `${Math.max(3, item.value / maxCategoryValue * 100)}%` }} /></div></div>) : <p className="text-xs text-slate-500 py-5">Nenhum dado disponível.</p>}</div></section>)}
            </div>
          </div>
        ) : (
          /* Gestão de Categorias e Subcategorias de Entrada ou Saída */
          <div className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  {catGroupKey === 'entrada'
                    ? 'Categorias e Subcategorias de Entrada (Receitas)'
                    : 'Categorias e Subcategorias de Saída (Despesas)'}
                </h2>
                <p className="text-xs text-slate-400">
                  Organize o plano de contas usado nos filtros e lançamentos financeiros.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  placeholder="Nova categoria principal..."
                  className="bg-[#060A12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
  type="button"
  disabled={loadingAction === 'addCat'}
  onClick={async () => {
    if (!newCatInput.trim()) return;
    const catName = newCatInput.trim();
    setLoadingAction('addCat');
    try {
      const res = await apiFetch('/api/financeiro/categorias', {
        method: 'POST',
        body: { type: catGroupKey, name: catName }
      });
      const createdCat = res?.category || {
        id: 'cat_' + Date.now(),
        name: catName,
        subcategories: ['Geral'],
        subcategoryItems: []
      };
      setCategories((prev) => ({
        ...prev,
        [catGroupKey]: [...prev[catGroupKey], createdCat]
      }));
      setNewCatInput('');
      addToast('Categoria adicionada!', 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao cadastrar categoria.');
    } finally {
      setLoadingAction(null);
    }
  }}
  className="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs disabled:opacity-60 flex items-center gap-1.5"
>
  {loadingAction === 'addCat' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : '+ Categoria'}
</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categories[catGroupKey].map((cat) => (
                <div key={cat.id} className="bg-[#060A12] border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-cyan-300">{cat.name}</h3>
                      <div className="flex gap-1">
                        {canDo('financeiro', 'edit') && <button type="button" title="Editar categoria" onClick={() => openFinanceEditor('category', { categoryGroup: catGroupKey, item: { id: cat.id, name: cat.name } })} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"><Edit2 className="w-3.5 h-3.5" /></button>}
                        {canDo('financeiro', 'delete') && <button type="button" title="Excluir categoria" onClick={() => deleteFinanceTaxonomyItem('category', catGroupKey, cat)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="w-3.5 h-3.5" /></button>}
                      </div>
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {(cat.subcategoryItems || []).map((sub) => (
                        <li
                          key={sub.id}
                          className="text-xs text-slate-300 flex items-center justify-between bg-[#0B1221] px-2.5 py-1.5 rounded-lg"
                        >
                          <span>{sub.name}</span>
                          <div className="flex gap-1">
                            {canDo('financeiro', 'edit') && <button type="button" title="Editar subcategoria" onClick={() => openFinanceEditor('subcategory', { categoryGroup: catGroupKey, categoryId: cat.id, item: sub })} className="rounded p-1 text-slate-500 hover:text-cyan-300"><Edit2 className="w-3 h-3" /></button>}
                            {canDo('financeiro', 'delete') && <button type="button" title="Excluir subcategoria" onClick={() => deleteFinanceTaxonomyItem('subcategory', catGroupKey, cat, sub)} className="rounded p-1 text-slate-500 hover:text-rose-300"><Trash2 className="w-3 h-3" /></button>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
                    <input
                      type="text"
                      value={newSubcatInputs[cat.id] || ''}
                      onChange={(e) =>
                        setNewSubcatInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                      }
                      placeholder="Nova subcategoria..."
                      className="flex-1 bg-[#0B1221] border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                    <button
  type="button"
  disabled={loadingAction === `addSub_${cat.id}`}
  onClick={async () => {
    const val = (newSubcatInputs[cat.id] || '').trim();
    if (!val) return;
    setLoadingAction(`addSub_${cat.id}`);
    try {
      const res = await apiFetch('/api/financeiro/categorias', {
        method: 'POST',
        body: {
          action: 'create_subcategory',
          categoryId: cat.id,
          name: val
        }
      });
      setCategories((prev) => ({
        ...prev,
        [catGroupKey]: prev[catGroupKey].map((c) =>
          c.id === cat.id ? { ...c, subcategories: [...c.subcategories, val], subcategoryItems: [...(c.subcategoryItems || []), { id: res.subcategory.id, name: res.subcategory.nome }] } : c
        )
      }));
      setNewSubcatInputs((prev) => ({ ...prev, [cat.id]: '' }));
      addToast('Subcategoria incluída!', 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao incluir subcategoria.');
    } finally {
      setLoadingAction(null);
    }
  }}
  className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold disabled:opacity-60 flex items-center justify-center"
>
  {loadingAction === `addSub_${cat.id}` ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : '+'}
</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {financeEditor.open && <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFinanceEditor((previous) => ({ ...previous, open: false })); }}>
          <form onSubmit={saveFinanceEditor} className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0B1221] p-5 shadow-2xl">
            <h2 className="text-base font-bold text-white">Editar {financeEditor.kind === 'category' ? 'categoria' : 'subcategoria'}</h2>
            <p className="mt-1 text-xs text-slate-400">O nome atualizado também será refletido nos lançamentos vinculados.</p>
            <input autoFocus value={financeEditor.data.name} onChange={(event) => setFinanceEditor((previous) => ({ ...previous, data: { ...previous.data, name: event.target.value } }))} className="mt-4 w-full rounded-xl border border-slate-700 bg-[#060A12] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500" placeholder="Nome" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setFinanceEditor((previous) => ({ ...previous, open: false }))} className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800">Cancelar</button>
              <button type="submit" disabled={loadingAction === 'saveFinanceEditor'} className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-60">{loadingAction === 'saveFinanceEditor' ? 'Salvando…' : 'Salvar'}</button>
            </div>
          </form>
        </div>}
      </div>
    );
  };

  // ==========================================
  // 7. MÓDULO: ARQUIVOS E PROJETOS NO GITHUB
  // ==========================================
  const [repoModal, setRepoModal] = useState({ open: false, mode: 'create', data: null });
  const [newFileTitle, setNewFileTitle] = useState('');
  const [newFileUrl, setNewFileUrl] = useState('');

  const openRepoModal = (mode, item = null) => {
    setNewFileTitle('');
    setNewFileUrl('');
    setRepoModal({
      open: true,
      mode,
      data: item
        ? JSON.parse(JSON.stringify(item))
        : {
            id: '',
            projectId: projects[0]?.id || '',
            repoName: 'uply-software/',
            repoUrl: 'https://github.com/uply-software/',
            version: 'v1.0.0',
            description: '',
            notes: '',
            files: []
          }
    });
  };

  const handleSaveRepo = async (e) => {
    e.preventDefault();
    const d = repoModal.data;
    if (!d.repoName.trim() || !d.repoUrl.trim()) {
      addToast('Informe o nome e o link do repositório no GitHub.', 'error');
      return;
    }
setLoadingAction('saveRepo');
    try {
      if (repoModal.mode === 'create') {
        const res = await apiFetch('/api/repositorios', {
          method: 'POST',
          body: d
        });
        const createdRepo = res?.repo || { ...d, id: 'r_' + Date.now() };
        setRepos((prev) => [createdRepo, ...prev]);
        addToast('Repositório e arquivos registrados!', 'success');
      } else {
        const res = await apiFetch(`/api/repositorios/${d.id}`, {
          method: 'PUT',
          body: d
        });
        const updatedRepo = res?.repo || d;
        setRepos((prev) => prev.map((r) => (r.id === updatedRepo.id ? updatedRepo : r)));
        addToast('Registro do repositório atualizado!', 'success');
      }
      setRepoModal({ open: false, mode: 'create', data: null });
    } catch (err) {
      handleApiError(err, 'Erro ao salvar repositório.');
    }
    finally {
      setLoadingAction(null);
    }
  };

  const renderArquivos = () => {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-bold text-white">Arquivos e Projetos no GitHub</h1>
            <p className="text-xs text-slate-400">
              Catálogo centralizado de repositórios, releases e documentação técnica dos projetos.
            </p>
          </div>
          <button
            onClick={() => openRepoModal('create')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" /> Registrar Repositório / Arquivos
          </button>
        </div>

        {/* Banner informativo transparente sobre futura integração OAuth GitHub */}
        <div className="bg-gradient-to-r from-cyan-950/50 via-[#0B1221] to-emerald-950/30 border border-cyan-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-white">
                Modo MVP: Cadastro e Vínculo Manual de Repositórios e Releases
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                A arquitetura já está preparada para futura integração via GitHub App / Webhooks (sincronização automática de branches, PRs e tags). Neste MVP, os links são cadastrados e abertos diretamente.
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              addToast(
                'A integração automática via GitHub OAuth / Webhooks será configurada na Fase 2 pós-MVP.',
                'info'
              )
            }
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold shrink-0 border border-slate-700"
          >
            Status da Integração GitHub
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {repos.map((repo) => (
            <div
              key={repo.id}
              className="bg-[#0B1221] border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-cyan-400">
                      {getProjectName(repo.projectId)}
                    </span>
                    <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5 font-mono">
                      <GitBranch className="w-4 h-4 text-emerald-400 shrink-0" />
                      {repo.repoName}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> {repo.version}
                  </span>
                </div>

                <p className="text-xs text-slate-300 mt-3">{repo.description}</p>
                {repo.notes && (
                  <p className="text-[11px] text-slate-400 mt-2 bg-[#060A12] p-2.5 rounded-xl border border-slate-800">
                    <strong className="text-slate-300">Observações:</strong> {repo.notes}
                  </p>
                )}

                <div className="mt-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    Arquivos e Documentos Relevantes ({repo.files.length})
                  </span>
                  <div className="space-y-1.5">
                    {repo.files.map((f, idx) => (
                      <a
                        key={idx}
                        href={f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#060A12] border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 group"
                      >
                        <span className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-cyan-400" />
                          {f.title}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <a
                  href={repo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                >
                  Abrir Repositório no GitHub <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openRepoModal('edit', repo)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      askConfirmation({
                        title: 'Remover registro de repositório?',
                        description: `Deseja excluir a referência "${repo.repoName}" do MVP?`,
                        onConfirm: async () => {
                          try {
                            await apiFetch(`/api/repositorios/${repo.id}`, { method: 'DELETE' });
                            setRepos((prev) => prev.filter((r) => r.id !== repo.id));
                            addToast('Repositório removido.', 'info');
                          } catch (err) {
                            handleApiError(err, 'Erro ao remover repositório.');
                          }
                        }
                      })
                    }
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ==========================================
  // RENDERIZAÇÃO DOS MODAIS GLOBAIS
  // ==========================================

  const NAV_ITEMS = [
    { id: 'painel', label: 'Painel', icon: LayoutDashboard },
    { id: 'kanban', label: 'Kanban', icon: Kanban },
    { id: 'agenda', label: 'Agenda', icon: CalendarIcon },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'empresas', label: 'Empresas', icon: Building2 },
    { id: 'usuarios', label: 'Usuários', icon: Users },
    { id: 'financeiro', label: 'Financeiro', icon: DollarSign },
    { id: 'arquivos', label: 'Arquivos e projetos', icon: FolderGit2 },
  ];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError('Informe usuário e senha para acessar.');
      return;
    }
    setIsSubmittingLogin(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { username: loginUsername.trim(), password: loginPassword },
        skipAuthRedirect: true
      });
      if (data?.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        setActiveMenu(pickFirstAccessibleMenu(data.user));
        addToast(`Bem-vindo(a) ao sistema UPLY, ${data.user.name}!`, 'success');
        setLoginPassword('');
        await carregarDadosDoSistema();
      }
    } catch (err) {
      setLoginError(err.message || 'Falha ao autenticar. Verifique suas credenciais.');
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-[#060A12] text-slate-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-cyan-500 selection:text-slate-950">
        <UplyBrandLogo />
        <div className="mt-6 flex items-center gap-2.5 text-cyan-400 text-xs font-semibold">
          <RefreshCw className="w-4 h-4 animate-spin" /> Verificando autenticação e permissões...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#060A12] text-slate-100 flex items-center justify-center p-4 font-sans selection:bg-cyan-500 selection:text-slate-950">
        <div className="w-full max-w-md bg-[#0B1221] border border-slate-800/90 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center">
            <UplyBrandLogo />
            <h1 className="text-xl font-bold text-white mt-5">Acesso ao Sistema Gerencial</h1>
            <p className="text-xs text-slate-400 mt-1">
              Entre com seu nome de usuário no sistema e senha para continuar.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Nome de usuário no sistema
              </label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Ex: lucas.andrade"
                className="w-full bg-[#060A12] border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Senha
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#060A12] border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmittingLogin}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isSubmittingLogin ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Autenticando...
                </>
              ) : (
                'Entrar na Plataforma UPLY'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#060A12] text-slate-100 flex flex-col lg:flex-row font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* MENU LATERAL DESKTOP */}
      <aside className={`hidden lg:flex lg:h-screen lg:sticky lg:top-0 overflow-hidden ${desktopSidebarCollapsed ? 'w-[76px]' : 'w-64'} shrink-0 bg-[#080E1A] border-r border-slate-800/80 flex-col justify-between p-3 transition-[width] duration-200`}>
        <div className="min-h-0 flex-1 flex flex-col">
          <div className={`flex items-center ${desktopSidebarCollapsed ? 'justify-center' : 'justify-between'} px-1 py-2`}>
            {!desktopSidebarCollapsed && <UplyBrandLogo />}
            <button type="button" title={desktopSidebarCollapsed ? 'Expandir menu' : 'Recolher menu'} onClick={() => setDesktopSidebarCollapsed((value) => !value)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/70 hover:text-cyan-300 transition-colors">
              {desktopSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <div className="mt-8 min-h-0 flex-1 overflow-y-auto space-y-1 pr-1">
            {!desktopSidebarCollapsed && <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
              Módulos do Sistema
            </p>}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              const hasAccess = canDo(item.id, 'access');
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  title={desktopSidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center ${desktopSidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'} py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : hasAccess
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      : 'text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <span className={`flex items-center ${desktopSidebarCollapsed ? '' : 'gap-3'}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : ''}`} />
                    {!desktopSidebarCollapsed && item.label}
                  </span>
                  {isActive && !desktopSidebarCollapsed && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Card do Usuário Autenticado & Logout */}
        <div className={`${desktopSidebarCollapsed ? 'p-2 items-center' : 'p-3'} shrink-0 rounded-2xl bg-[#060A12] border border-slate-800 space-y-2 flex flex-col`}>
          <div className="flex items-center justify-between">
            {!desktopSidebarCollapsed && <span className="text-[10px] uppercase font-bold text-cyan-400">Sessão Ativa</span>}
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          {!desktopSidebarCollapsed && <div className="bg-[#0B1221] border border-slate-700/80 rounded-xl p-2.5">
            <p className="text-xs font-bold text-white truncate">{currentUser?.name || 'Usuário Autenticado'}</p>
            <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400">
              <span className="truncate">{currentUser?.role || 'Colaborador'}</span>
              <span className="text-[10px] font-mono text-cyan-400">@{currentUser?.username || ''}</span>
            </div>
          </div>}
          <button type="button" title={desktopSidebarCollapsed ? `Caixa Real: ${formatCurrencyBRL(totalCashBalance)}` : undefined} onClick={() => { setActiveMenu('financeiro'); setFinanceTab('caixa'); }} className={`w-full rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-300 hover:bg-emerald-500/10 transition-colors ${desktopSidebarCollapsed ? 'p-2 flex justify-center' : 'px-2.5 py-2 flex items-center justify-between'}`}>
            <span className={`flex items-center ${desktopSidebarCollapsed ? '' : 'gap-2'} text-[11px] font-semibold`}><Wallet className="w-4 h-4" />{!desktopSidebarCollapsed && 'Caixa Real'}</span>
            {!desktopSidebarCollapsed && <span className="text-[11px] font-mono font-bold">{formatCurrencyBRL(totalCashBalance)}</span>}
          </button>
          <button
  type="button"
  disabled={loadingAction === 'logout'}
  onClick={handleLogout}
  title={desktopSidebarCollapsed ? 'Sair do Sistema' : undefined}
  className={`w-full mt-1 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 disabled:opacity-60 text-[11px] font-semibold flex items-center justify-center ${desktopSidebarCollapsed ? '' : 'gap-1.5'} transition-colors`}
>
  {loadingAction === 'logout' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />} {!desktopSidebarCollapsed && 'Sair do Sistema'}
</button>
        </div>
      </aside>

      {/* HEADER MOBILE / TABLET */}
      <header className="lg:hidden bg-[#080E1A] border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <UplyBrandLogo />
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-[#0B1221] border border-slate-800 text-slate-200"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* DRAWER MOBILE */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex">
          <div className="w-72 bg-[#080E1A] border-r border-slate-800 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <UplyBrandLogo />
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : 'text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-800">
              <div className="p-3 rounded-2xl bg-[#060A12] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-cyan-400">Sessão Ativa</span>
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="bg-[#0B1221] border border-slate-700/80 rounded-xl p-2.5">
                  <p className="text-xs font-bold text-white truncate">{currentUser?.name || 'Usuário Autenticado'}</p>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400">
                    <span className="truncate">{currentUser?.role || 'Colaborador'}</span>
                    <span className="text-[10px] font-mono text-cyan-400">@{currentUser?.username || ''}</span>
                  </div>
                </div>
                <button type="button" onClick={() => { setActiveMenu('financeiro'); setFinanceTab('caixa'); setMobileMenuOpen(false); }} className="w-full rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-2 flex items-center justify-between text-emerald-300">
                  <span className="flex items-center gap-2 text-[11px] font-semibold"><Wallet className="w-4 h-4" />Caixa Real</span>
                  <span className="text-[11px] font-mono font-bold">{formatCurrencyBRL(totalCashBalance)}</span>
                </button>
                <button
  type="button"
  disabled={loadingAction === 'logout'}
  onClick={handleLogout}
  className="w-full mt-1 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 disabled:opacity-60 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
>
  {loadingAction === 'logout' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />} Sair do Sistema
</button>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto lg:h-screen">
        {isLoadingView ? (
          <div className="h-96 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-7 h-7 text-cyan-400 animate-spin" />
            <span className="text-xs text-slate-400">Carregando módulo UPLY...</span>
          </div>
        ) : (
          <>
            {activeMenu === 'painel' && renderPainel()}
            {activeMenu === 'kanban' && renderKanban()}
            {activeMenu === 'agenda' && renderAgenda()}
            {activeMenu === 'tasks' && renderTasks()}
            {activeMenu === 'empresas' && renderEmpresas()}
            {activeMenu === 'usuarios' && renderUsuarios()}
            {activeMenu === 'financeiro' && renderFinanceiro()}
            {activeMenu === 'arquivos' && renderArquivos()}
          </>
        )}
      </main>

      {/* ========================================== */}
      {/* MODAL DE GERENCIAMENTO DINÂMICO DE ETAPAS DO KANBAN */}
      {/* ========================================== */}
      {stagesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">Gerenciar Pipes e Colunas</h3>
              <button
                onClick={() => setStagesModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddKanbanPipe} className="flex gap-2 mb-3">
              <input
                type="text"
                value={newPipeNameInput}
                onChange={(e) => setNewPipeNameInput(e.target.value)}
                placeholder="Nome do novo pipe..."
                className="flex-1 bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button type="submit" disabled={loadingAction === 'addPipe'} className="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-60 text-xs font-bold text-cyan-300 shrink-0">
                {loadingAction === 'addPipe' ? 'Criando...' : '+ Novo pipe'}
              </button>
            </form>

            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Pipe selecionado</label>
            <select value={managerPipeId} onChange={(e) => setManagerPipeId(e.target.value)} className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white mb-4">
              <option value="">Selecione um pipe...</option>
              {kanbanPipes.map((pipe) => <option key={pipe.id} value={pipe.id}>{pipe.nome}</option>)}
            </select>

            <form onSubmit={handleAddKanbanStage} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newStageNameInput}
                onChange={(e) => setNewStageNameInput(e.target.value)}
                placeholder="Nome da nova coluna..."
                disabled={!managerPipeId}
                className="flex-1 bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
  type="submit"
  disabled={loadingAction === 'addStage' || !managerPipeId}
  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white shrink-0 flex items-center gap-1.5"
>
  {loadingAction === 'addStage' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  + Coluna
</button>
            </form>

            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              {managerPipeStages.map((stage, idx) => {
                const count = projects.filter((p) => p.stageId === stage.id || (!p.stageId && p.stage === stage.nome)).length;
                return (
                  <div
                    key={stage.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#060A12] border border-slate-800 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">
                        {idx + 1}. {stage.nome}
                      </span>
                      <span className="ml-2 text-[11px] text-slate-400">({count} projeto(s))</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveKanbanStage(stage)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                      title="Remover coluna"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              {managerPipeId && managerPipeStages.length === 0 && <p className="text-xs text-slate-400 text-center py-6">Nenhuma coluna neste pipe. Adicione a primeira acima.</p>}
              {!managerPipeId && kanbanPipes.length === 0 && <p className="text-xs text-slate-400 text-center py-6">Crie um pipe para começar a organizar o Kanban.</p>}
            </div>

            <div className="flex justify-end pt-4 mt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStagesModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-200"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE TASKS */}
      {/* ========================================== */}
      {taskModal.open && taskModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {taskModal.mode === 'create' ? 'Nova Task' : 'Editar Task'}
              </h3>
              <button
                onClick={() => setTaskModal({ open: false, mode: 'create', data: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Responsável <span className="text-emerald-400">*</span>
                </label>
                <select
                  value={taskModal.data.userId}
                  onChange={(e) =>
                    setTaskModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, userId: e.target.value }
                    }))
                  }
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Descrição <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={taskModal.data.description}
                  onChange={(e) =>
                    setTaskModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value }
                    }))
                  }
                  placeholder="Descreva a atividade a ser executada..."
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={taskModal.data.date}
                    onChange={(e) =>
                      setTaskModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, date: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Hora</label>
                  <input
                    type="time"
                    required
                    value={taskModal.data.time}
                    onChange={(e) =>
                      setTaskModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, time: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Prioridade
                  </label>
                  <select
                    value={taskModal.data.priority}
                    onChange={(e) =>
                      setTaskModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, priority: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                    <option value="Urgente">Urgente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={taskModal.data.status}
                    onChange={(e) =>
                      setTaskModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, status: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="pendente">Pendente</option>
                    <option value="em andamento">Em andamento</option>
                    <option value="concluido">Concluído</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Observação
                </label>
                <textarea
                  rows={3}
                  value={taskModal.data.notes}
                  onChange={(e) =>
                    setTaskModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, notes: e.target.value }
                    }))
                  }
                  placeholder="Detalhes adicionais ou observações..."
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setTaskModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveTask'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveTask' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Task
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE PROJETO (KANBAN) */}
      {/* ========================================== */}
      {projectModal.open && projectModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {projectModal.mode === 'create' ? 'Nova oportunidade' : 'Detalhes da oportunidade'}
              </h3>
              <button
                onClick={() => {
                  if (projectFormDirty) {
                    askConfirmation({
                      title: 'Descartar alterações?',
                      description: 'Existem informações alteradas neste projeto que ainda não foram salvas.',
                      confirmLabel: 'Descartar',
                      onConfirm: () => setProjectModal({ open: false, mode: 'create', data: null })
                    });
                  } else {
                    setProjectModal({ open: false, mode: 'create', data: null });
                  }
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Nome do Projeto <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={projectModal.data.name}
                  onChange={(e) => {
                    setProjectFormDirty(true);
                    setProjectModal((prev) => ({ ...prev, data: { ...prev.data, name: e.target.value } }));
                  }}
                  placeholder="Ex: Plataforma B2B Pagamentos"
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Cliente <span className="text-emerald-400">*</span>
                  </label>
                  <select
                    value={projectModal.data.companyId}
                    onChange={(e) => {
                      setProjectFormDirty(true);
                      setProjectModal((prev) => ({ ...prev, data: { ...prev.data, companyId: e.target.value } }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="">Selecione um cliente...</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.tradeName || c.name}
                      </option>
                    ))}
                  </select>
                  {canDo('empresas', 'create') && <button type="button" onClick={() => { setQuickCompanyFromProject(true); openCompanyModal('create'); }} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200">
                    <Plus className="w-3.5 h-3.5" /> Cadastrar cliente nesta tela
                  </button>}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Responsável UPLY <span className="text-emerald-400">*</span>
                  </label>
                  <select
                    value={projectModal.data.responsibleId}
                    onChange={(e) => {
                      setProjectFormDirty(true);
                      setProjectModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, responsibleId: e.target.value }
                      }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Etapa do Kanban
                  </label>
                  <select
                    value={projectModal.data.stageId || ''}
                    onChange={(e) => {
                      const stage = kanbanStageObjects.find((item) => item.id === e.target.value);
                      setProjectFormDirty(true);
                      setProjectModal((prev) => ({ ...prev, data: { ...prev.data, stageId: stage?.id || '', stage: stage?.nome || '' } }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    {kanbanStageObjects.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {kanbanPipes.find((pipe) => pipe.id === stage.pipeline_id)?.nome || 'Pipe'} · {stage.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Prazo Estimado
                  </label>
                  <input
                    type="date"
                    value={projectModal.data.deadline}
                    onChange={(e) => {
                      setProjectFormDirty(true);
                      setProjectModal((prev) => ({ ...prev, data: { ...prev.data, deadline: e.target.value } }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>

                <CurrencyInputBRL
                  label="Valor do Projeto"
                  value={projectModal.data.value}
                  onChange={(val) => {
                    setProjectFormDirty(true);
                    setProjectModal((prev) => ({ ...prev, data: { ...prev.data, value: val } }));
                  }}
                />
              </div>

              {(
                <div className="min-w-0 rounded-xl border border-slate-800 bg-[#060A12] p-4 space-y-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-300">Empresa e contato principal</h4>
                    <p className="mt-1 text-sm text-white">{companies.find((company) => company.id === projectModal.data.companyId)?.name || 'Empresa não encontrada'}</p>
                    {(() => {
                      const company = companies.find((item) => item.id === projectModal.data.companyId);
                      return <p className="text-xs text-slate-400">{company?.responsibleName || 'Sem contato'} · {company?.phone || company?.email || 'Sem WhatsApp ou e-mail'}</p>;
                    })()}
                  </div>
                  <div className="border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-300">Produtos / serviços</h4>
                      <button type="button" onClick={() => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, lineItems: [...(prev.data.lineItems || []), { type: 'Sistema', description: '', value: 0 }] } })); }} className="text-xs font-semibold text-cyan-300">+ Adicionar item</button>
                    </div>
                    {(projectModal.data.lineItems || []).map((item, index) => (
                      <div key={item.id || index} className="mt-2 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,0.8fr)_auto]">
                        <input value={item.type || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => { const items = [...(prev.data.lineItems || [])]; items[index] = { ...items[index], type: e.target.value }; return { ...prev, data: { ...prev.data, lineItems: items } }; }); }} placeholder="Tipo" className="w-full min-w-0 bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                        <input value={item.description || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => { const items = [...(prev.data.lineItems || [])]; items[index] = { ...items[index], description: e.target.value }; return { ...prev, data: { ...prev.data, lineItems: items } }; }); }} placeholder="Especificação" className="w-full min-w-0 bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                        <input type="number" min="0" step="0.01" value={item.value ?? 0} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => { const items = [...(prev.data.lineItems || [])]; items[index] = { ...items[index], value: Number(e.target.value) }; return { ...prev, data: { ...prev.data, lineItems: items } }; }); }} placeholder="Valor (R$)" aria-label="Valor do item em reais" className="w-full min-w-0 bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                        <button type="button" onClick={() => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, lineItems: (prev.data.lineItems || []).filter((_, i) => i !== index) } })); }} className="px-2 text-rose-400" aria-label="Remover item">×</button>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-cyan-300">Campos personalizados</h4>
                      <button type="button" onClick={() => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, customFields: [...(prev.data.customFields || []), { name: '', value: '' }] } })); }} className="text-xs font-semibold text-cyan-300">+ Adicionar campo</button>
                    </div>
                    {(projectModal.data.customFields || []).map((field, index) => (
                      <div key={index} className="mt-2 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]">
                        <input value={field.name || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => { const fields = [...(prev.data.customFields || [])]; fields[index] = { ...fields[index], name: e.target.value }; return { ...prev, data: { ...prev.data, customFields: fields } }; }); }} placeholder="Nome do campo" className="w-full min-w-0 bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                        <input value={field.value || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => { const fields = [...(prev.data.customFields || [])]; fields[index] = { ...fields[index], value: e.target.value }; return { ...prev, data: { ...prev.data, customFields: fields } }; }); }} placeholder="Valor" className="w-full min-w-0 bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                        <button type="button" onClick={() => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, customFields: (prev.data.customFields || []).filter((_, i) => i !== index) } })); }} className="px-2 text-rose-400" aria-label="Remover campo">×</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {projectModal.mode === 'edit' && (() => {
                const stageName = String(projectModal.data.stage || '').toLowerCase();
                const showOnboarding = stageName.includes('fech') || stageName.includes('onboard') || stageName.includes('fatur') || stageName.includes('conclu');
                if (!showOnboarding) return null;
                return (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wide text-amber-300">Ativação e dados financeiros</h4>
                      <p className="mt-1 text-[11px] text-slate-400">Disponível nesta etapa de fechamento/onboarding. A senha só é gravada como hash.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="text-[11px] text-slate-300">Slug de acesso
                        <input value={projectModal.data.onboardingSlug || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, onboardingSlug: createSlug(e.target.value) } })); }} className="mt-1 w-full bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                      </label>
                      <label className="text-[11px] text-slate-300">Chave Pix
                        <input value={projectModal.data.onboardingPixKey || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, onboardingPixKey: e.target.value } })); }} className="mt-1 w-full bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                      </label>
                      <label className="text-[11px] text-slate-300">Senha inicial do portal
                        <input type="password" value={projectModal.data.onboardingPassword || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, onboardingPassword: e.target.value } })); }} placeholder="Definir senha inicial" className="mt-1 w-full bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white" />
                      </label>
                      <label className="text-[11px] text-slate-300">Categoria de despesa
                        <select value={projectModal.data.onboardingExpenseCategory || ''} onChange={(e) => { setProjectFormDirty(true); setProjectModal((prev) => ({ ...prev, data: { ...prev.data, onboardingExpenseCategory: e.target.value } })); }} className="mt-1 w-full bg-[#070C17] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white">
                          <option value="">Selecione...</option>
                          {categories.saida.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Escopo e Observações Técnicas
                </label>
                <textarea
                  rows={3}
                  value={projectModal.data.description}
                  onChange={(e) => {
                    setProjectFormDirty(true);
                    setProjectModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value }
                    }));
                  }}
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setProjectModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveProject'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveProject' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Projeto
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE COMPROMISSO (AGENDA) */}
      {/* ========================================== */}
      {appointmentModal.open && appointmentModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {appointmentModal.mode === 'create' ? 'Novo Compromisso na Agenda' : 'Editar Compromisso'}
              </h3>
              <button
                onClick={() => setAppointmentModal({ open: false, mode: 'create', data: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Título do Compromisso <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={appointmentModal.data.title}
                  onChange={(e) =>
                    setAppointmentModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, title: e.target.value }
                    }))
                  }
                  placeholder="Ex: Reunião de Alinhamento de Arquitetura"
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={appointmentModal.data.date}
                    onChange={(e) =>
                      setAppointmentModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, date: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Horário</label>
                  <input
                    type="time"
                    required
                    value={appointmentModal.data.time}
                    onChange={(e) =>
                      setAppointmentModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, time: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Projeto</label>
                  <select
                    value={appointmentModal.data.projectId}
                    onChange={(e) =>
                      setAppointmentModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, projectId: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Cliente</label>
                  <select
                    value={appointmentModal.data.companyId}
                    onChange={(e) =>
                      setAppointmentModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, companyId: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.tradeName || c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Responsável</label>
                  <select
                    value={appointmentModal.data.userId}
                    onChange={(e) =>
                      setAppointmentModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, userId: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Descrição / Pauta</label>
                <textarea
                  rows={3}
                  value={appointmentModal.data.description}
                  onChange={(e) =>
                    setAppointmentModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value }
                    }))
                  }
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAppointmentModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveAppointment'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveAppointment' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Compromisso
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE EMPRESAS (CLIENTES / FORNECEDORES) */}
      {/* ========================================== */}
      {companyModal.open && companyModal.data && (
        <div className={`fixed inset-0 ${quickCompanyFromProject ? 'z-[60]' : 'z-50'} bg-black/75 backdrop-blur-sm flex items-center justify-center p-4`}>
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {companyModal.mode === 'create'
                  ? quickCompanyFromProject ? 'Cadastro rápido de Cliente' : 'Cadastrar Empresa (Cliente / Fornecedor)'
                  : 'Editar Cadastro da Empresa'}
              </h3>
              <button
                onClick={() => { setCompanyModal({ open: false, mode: 'create', data: null }); setQuickCompanyFromProject(false); }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-4">
              {/* Tipo de pessoa, CPF/CNPJ e Tipo de cadastro */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Tipo de Pessoa
                  </label>
                  <select
                    value={companyModal.data.personType}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, personType: e.target.value, document: '' }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    <option value="CNPJ">Pessoa Jurídica (CNPJ)</option>
                    <option value="CPF">Pessoa Física (CPF)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    {companyModal.data.personType}
                  </label>
                  <input
                    type="text"
                    value={companyModal.data.document}
                    onChange={(e) => companyModal.data.personType === 'CNPJ'
                      ? handleDocumentLookup(e.target.value)
                      : setCompanyModal((prev) => ({ ...prev, data: { ...prev.data, document: formatCPF(e.target.value) } }))}
                    placeholder={companyModal.data.personType === 'CNPJ' ? '00.000.000/0001-00' : '000.000.000-00'}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Tipo de Cadastro
                  </label>
                  <select
                    value={companyModal.data.registrationType}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, registrationType: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    <option value="Cliente">Cliente</option>
                    <option value="Fornecedor">Fornecedor</option>
                    <option value="Ambos">Ambos (Cliente e Fornecedor)</option>
                  </select>
                </div>
              </div>

              {/* Razão Social / Nome Completo e Nome Fantasia */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    {companyModal.data.personType === 'CNPJ' ? 'Razão Social' : 'Nome Completo'}{' '}
                    <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyModal.data.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          name: val,
                          slug: createSlug(prev.data.tradeName || val)
                        }
                      }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>

                {companyModal.data.personType === 'CNPJ' && (
                  <div>
                    <details>
                    <summary className="cursor-pointer text-xs font-semibold text-slate-400 mb-1">Nome Fantasia (opcional)</summary>
                    <input
                      type="text"
                      value={companyModal.data.tradeName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanyModal((prev) => ({
                          ...prev,
                          data: {
                            ...prev.data,
                            tradeName: val,
                            slug: createSlug(val || prev.data.name)
                          }
                        }));
                      }}
                      className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                    />
                    </details>
                  </div>
                )}
              </div>

              <details className="rounded-xl border border-slate-800 bg-[#060A12] p-3.5 space-y-3">
                <summary className="cursor-pointer text-xs font-bold uppercase text-slate-300">Complementos opcionais · endereço e ramo de atividade</summary>
              {/* Endereço e CEP com preenchimento automático / manual */}
              <div className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-cyan-400">Endereço e Localização</span>
                  {cepStatusMessage && (
                    <span className="text-[11px] text-emerald-400">{cepStatusMessage}</span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase text-slate-400 mb-1">CEP</label>
                    <input
                      type="text"
                      value={companyModal.data.cep}
                      onChange={(e) => handleCepLookup(e.target.value)}
                      placeholder="00000-000"
                      className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase text-slate-400 mb-1">
                      Logradouro e Número
                    </label>
                    <input
                      type="text"
                      value={companyModal.data.street}
                      onChange={(e) =>
                        setCompanyModal((prev) => ({
                          ...prev,
                          data: { ...prev.data, street: e.target.value }
                        }))
                      }
                      placeholder="Av. / Rua, número, complemento"
                      className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[11px] uppercase text-slate-400 mb-1">Cidade</label>
                      <input
                        type="text"
                        value={companyModal.data.city}
                        onChange={(e) =>
                          setCompanyModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, city: e.target.value }
                          }))
                        }
                        className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-slate-400 mb-1">UF</label>
                      <input
                        type="text"
                        maxLength={2}
                        value={companyModal.data.state}
                        onChange={(e) =>
                          setCompanyModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, state: e.target.value.toUpperCase() }
                          }))
                        }
                        className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-2 py-2 text-xs text-white uppercase text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Ramo de Atividade (com opção de cadastrar novo) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Ramo de Atividade
                  </label>
                  <select
                    value={companyModal.data.industry}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, industry: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    {industries.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Cadastrar Novo Ramo de Atividade
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newIndustryName}
                      onChange={(e) => setNewIndustryName(e.target.value)}
                      placeholder="Ex: Indústria Farmacêutica"
                      className="flex-1 bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <button
  type="button"
  disabled={loadingAction === 'addIndustry'}
  onClick={async () => {
    if (!newIndustryName.trim()) return;
    const val = newIndustryName.trim();
    setLoadingAction('addIndustry');
    try {
      const res = await apiFetch('/api/empresas', {
        method: 'POST',
        body: { action: 'create_industry', name: val }
      });
      const nameAdded = res?.industry || val;
      setIndustries((prev) => (prev.includes(nameAdded) ? prev : [...prev, nameAdded]));
      setCompanyModal((prev) => ({
        ...prev,
        data: { ...prev.data, industry: nameAdded }
      }));
      setNewIndustryName('');
      addToast(`Ramo "${nameAdded}" adicionado e selecionado!`, 'success');
    } catch (err) {
      handleApiError(err, 'Erro ao cadastrar novo ramo de atividade.');
    } finally {
      setLoadingAction(null);
    }
  }}
  className="px-3 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 disabled:opacity-60 flex items-center gap-1.5"
>
  {loadingAction === 'addIndustry' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : '+ Incluir'}
</button>
                  </div>
                </div>
              </div>

              </details>

              {/* Responsáveis (Múltiplos), E-mail e Telefone */}
              <div className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase text-cyan-300">
                    Responsáveis pela Empresa ({(companyModal.data.responsibles || []).length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          responsibles: [...(prev.data.responsibles || []), '']
                        }
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30"
                  >
                    + Adicionar Responsável
                  </button>
                </div>
                <div className="space-y-2">
                  {(companyModal.data.responsibles || ['']).map((resp, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        required={idx === 0}
                        value={resp}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCompanyModal((prev) => {
                            const updated = [...(prev.data.responsibles || [])];
                            updated[idx] = val;
                            return {
                              ...prev,
                              data: {
                                ...prev.data,
                                responsibles: updated,
                                responsibleName: updated[0] || ''
                              }
                            };
                          });
                        }}
                        placeholder={`Nome do responsável ${idx + 1}...`}
                        className="flex-1 bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      {(companyModal.data.responsibles || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCompanyModal((prev) => {
                              const updated = prev.data.responsibles.filter((_, i) => i !== idx);
                              return {
                                ...prev,
                                data: {
                                  ...prev.data,
                                  responsibles: updated,
                                  responsibleName: updated[0] || ''
                                }
                              };
                            })
                          }
                          className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                          title="Remover responsável"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    E-mail do responsável (opcional se houver WhatsApp)
                  </label>
                  <input
                      type="email"
                      required={!companyModal.data.phone}
                    value={companyModal.data.email}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, email: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    WhatsApp do responsável (opcional se houver e-mail)
                  </label>
                  <input
                      type="text"
                      required={!companyModal.data.email}
                    value={companyModal.data.phone}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, phone: formatPhone(e.target.value) }
                      }))
                    }
                    placeholder="(11) 99999-0000"
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
              </div>

              <details className="rounded-xl border border-slate-800 bg-[#060A12] p-3.5 space-y-3">
              {/* Quem conseguiu o cliente? (Usuário cadastrado ou Pessoa Externa) */}
              <div className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase text-cyan-300">
                    Quem conseguiu o cliente? (Origem Comercial)
                  </label>
                  <div className="flex items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={companyModal.data.acquiredByType === 'user'}
                        onChange={() =>
                          setCompanyModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, acquiredByType: 'user' }
                          }))
                        }
                      />
                      <span>Usuário do Sistema</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={companyModal.data.acquiredByType === 'external'}
                        onChange={() =>
                          setCompanyModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, acquiredByType: 'external' }
                          }))
                        }
                      />
                      <span>Pessoa Externa / Indicação</span>
                    </label>
                  </div>
                </div>

                {companyModal.data.acquiredByType === 'user' ? (
                  <select
                    value={companyModal.data.acquiredByUserId}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, acquiredByUserId: e.target.value }
                      }))
                    }
                    className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={companyModal.data.acquiredByExternalName}
                    onChange={(e) =>
                      setCompanyModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, acquiredByExternalName: e.target.value }
                      }))
                    }
                    placeholder="Informe o nome do parceiro ou indicador externo..."
                    className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                )}
              </div>
              </details>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCompanyModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveCompany'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveCompany' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Cadastro
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE USUÁRIO E MATRIZ DE PERMISSÕES */}
      {/* ========================================== */}
      {userModal.open && userModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {userModal.mode === 'create' ? 'Novo Usuário do Sistema' : 'Editar Usuário e Permissões'}
              </h3>
              <button
                onClick={() => setUserModal({ open: false, mode: 'create', data: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Nome Completo <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={userModal.data.name}
                    onChange={(e) =>
                      setUserModal((prev) => ({ ...prev, data: { ...prev.data, name: e.target.value } }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Nome de Usuário <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={userModal.data.username}
                    onChange={(e) =>
                      setUserModal((prev) => ({ ...prev, data: { ...prev.data, username: e.target.value } }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={userModal.data.email}
                    onChange={(e) =>
                      setUserModal((prev) => ({ ...prev, data: { ...prev.data, email: e.target.value } }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">CPF</label>
                  <input
                    type="text"
                    value={userModal.data.cpf}
                    onChange={(e) =>
                      setUserModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, cpf: formatCPF(e.target.value) }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Contato</label>
                  <input
                    type="text"
                    value={userModal.data.phone}
                    onChange={(e) =>
                      setUserModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, phone: formatPhone(e.target.value) }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">Cargo</label>
                  <input
                    type="text"
                    value={userModal.data.role}
                    onChange={(e) =>
                      setUserModal((prev) => ({ ...prev, data: { ...prev.data, role: e.target.value } }))
                    }
                    placeholder="Ex: Engenheiro de Software Sênior"
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Senha de Acesso (Oculta após salvar)
                  </label>
                  <input
                    type="password"
                    value={userModal.data.passwordInput || ''}
                    onChange={(e) =>
                      setUserModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, passwordInput: e.target.value }
                      }))
                    }
                    placeholder={
                      userModal.data.hasSavedPassword
                        ? '•••••••• (Deixe em branco para manter)'
                        : 'Digite a senha inicial'
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {/* Matriz de Permissões */}
              <div className="border border-slate-800 rounded-2xl overflow-hidden">
                <div className="bg-[#060A12] px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-300">
                    Matriz de Permissões por Módulo e Ação
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Ações exigem acesso ao menu habilitado
                  </span>
                </div>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#070C17] text-[11px] uppercase text-slate-400 border-b border-slate-800">
                      <th className="py-2.5 px-4">Módulo</th>
                      <th className="py-2.5 px-3 text-center">Acessar Menu</th>
                      <th className="py-2.5 px-3 text-center">Incluir</th>
                      <th className="py-2.5 px-3 text-center">Editar</th>
                      <th className="py-2.5 px-3 text-center">Deletar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {SYSTEM_MODULES.map((m) => {
                      const perm = userModal.data.permissions?.[m.id] || {
                        access: false,
                        create: false,
                        edit: false,
                        delete: false
                      };
                      return (
                        <tr key={m.id} className="hover:bg-slate-800/20">
                          <td className="py-2.5 px-4 font-semibold text-white">{m.label}</td>
                          {['access', 'create', 'edit', 'delete'].map((act) => (
                            <td key={act} className="py-2.5 px-3 text-center">
                              <input
                                type="checkbox"
                                checked={ Boolean(perm[act]) }
                                onChange={() => togglePermissionCell(m.id, act)}
                                className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setUserModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveUser'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveUser' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Usuário e Permissões
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL FINANCEIRO (COM GERADOR DE PARCELAS) */}
      {/* ========================================== */}
      {financeModal.open && financeModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {financeModal.data.type === 'receber'
                  ? 'Lançamento de Conta a Receber (Entrada)'
                  : 'Lançamento de Conta a Pagar (Saída)'}
              </h3>
              <button
                onClick={() => setFinanceModal({ open: false, mode: 'create', data: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFinance} className="space-y-4">
              {/* Seletor de empresa com busca e tecla Enter */}
              <SearchableCompanySelector
                companies={companies}
                selectedId={financeModal.data.companyId}
                onSelect={(id) =>
                  setFinanceModal((prev) => ({
                    ...prev,
                    data: { ...prev.data, companyId: id }
                  }))
                }
                label={
                  financeModal.data.type === 'receber'
                    ? 'Cliente Relacionado (Enter seleciona o 1º)'
                    : 'Fornecedor / Empresa Relacionada (Enter seleciona o 1º)'
                }
              />

              {/* Categoria e Subcategoria filtradas conforme entrada ou saída */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Categoria
                  </label>
                  <select
                    value={financeModal.data.category}
                    onChange={(e) => {
                      const catName = e.target.value;
                      const list =
                        financeModal.data.type === 'receber' ? categories.entrada : categories.saida;
                      const found = list.find((c) => c.name === catName);
                      setFinanceModal((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          category: catName,
                          subcategory: found?.subcategories?.[0] || ''
                        }
                      }));
                    }}
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    {(financeModal.data.type === 'receber' ? categories.entrada : categories.saida).map(
                      (c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Subcategoria
                  </label>
                  <select
                    value={financeModal.data.subcategory}
                    onChange={(e) =>
                      setFinanceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, subcategory: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    {(
                      (financeModal.data.type === 'receber' ? categories.entrada : categories.saida).find(
                        (c) => c.name === financeModal.data.category
                      )?.subcategories || ['Geral']
                    ).map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Descrição do Lançamento <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={financeModal.data.description}
                  onChange={(e) =>
                    setFinanceModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value }
                    }))
                  }
                  placeholder="Ex: Desenvolvimento Sprint 4 / Fatura Cloud"
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <CurrencyInputBRL
                  label="Valor Total (BRL)"
                  required
                  value={financeModal.data.value}
                  onChange={(val) =>
                    setFinanceModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, value: val }
                    }))
                  }
                />

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                    Data de Vencimento
                  </label>
                  <input
                    type="date"
                    value={financeModal.data.dueDate}
                    onChange={(e) =>
                      setFinanceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, dueDate: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                    Situação
                  </label>
                  <select
                    value={financeModal.data.status}
                    onChange={(e) =>
                      setFinanceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, status: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    <option value="pendente">Pendente</option>
                    <option value="pago">
                      {financeModal.data.type === 'receber' ? 'Recebido' : 'Pago'}
                    </option>
                    <option value="vencido">Vencido</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
                {financeModal.data.status === 'pago' && (
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Conta corrente da baixa</label>
                    <select value={financeModal.data.accountId || ''} onChange={(e) => setFinanceModal((prev) => ({ ...prev, data: { ...prev.data, accountId: e.target.value } }))} className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white">
                      <option value="">Selecione a conta...</option>
                      {accounts.map((account) => <option key={account.id} value={account.id}>{account.name}{account.bank ? ` · ${account.bank}` : ''}</option>)}
                    </select>
                    {accounts.length === 0 && <p className="text-[11px] text-amber-300 mt-1">Cadastre uma conta corrente na aba Contas Correntes antes de dar baixa.</p>}
                  </div>
                )}
              </div>

              {/* Opção de gerar parcelas automaticamente */}
              {financeModal.mode === 'create' && (
                <div className="p-4 rounded-2xl bg-[#060A12] border border-slate-800 space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={financeModal.data.generateInstallments}
                      onChange={(e) =>
                        setFinanceModal((prev) => ({
                          ...prev,
                          data: { ...prev.data, generateInstallments: e.target.checked }
                        }))
                      }
                      className="w-4 h-4 accent-cyan-400 rounded"
                    />
                    <span className="text-xs font-bold text-cyan-300">
                      Gerar parcelas automaticamente a partir deste valor
                    </span>
                  </label>

                  {financeModal.data.generateInstallments && (
                    <div className="space-y-3 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] uppercase text-slate-400 mb-1">
                            Qtd. de Parcelas
                          </label>
                          <input
                            type="number"
                            min={2}
                            max={24}
                            value={financeModal.data.installmentCount}
                            onChange={(e) =>
                              setFinanceModal((prev) => ({
                                ...prev,
                                data: { ...prev.data, installmentCount: Number(e.target.value) }
                              }))
                            }
                            className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] uppercase text-slate-400 mb-1">
                            Regra de Repetição
                          </label>
                          <select
                            value={financeModal.data.installmentRule}
                            onChange={(e) =>
                              setFinanceModal((prev) => ({
                                ...prev,
                                data: { ...prev.data, installmentRule: e.target.value }
                              }))
                            }
                            className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                          >
                            <option value="7dias">A cada 7 dias</option>
                            <option value="15dias">A cada 15 dias</option>
                            <option value="personalizada">Repetição personalizada (intervalo + unidade)</option>
                            <option value="especifica">Data específica para cada parcela</option>
                          </select>
                        </div>
                      </div>

                      {financeModal.data.installmentRule === 'personalizada' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">Intervalo</label>
                            <input
                              type="number"
                              min={1}
                              value={financeModal.data.customInterval}
                              onChange={(e) =>
                                setFinanceModal((prev) => ({
                                  ...prev,
                                  data: { ...prev.data, customInterval: Number(e.target.value) }
                                }))
                              }
                              className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">Unidade de Tempo</label>
                            <select
                              value={financeModal.data.customUnit}
                              onChange={(e) =>
                                setFinanceModal((prev) => ({
                                  ...prev,
                                  data: { ...prev.data, customUnit: e.target.value }
                                }))
                              }
                              className="w-full bg-[#0B1221] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                            >
                              <option value="dias">Dias</option>
                              <option value="meses">Meses</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Prévia das parcelas */}
                      <div className="border border-slate-800 rounded-xl p-3 bg-[#0B1221] space-y-2">
                        <span className="text-[11px] font-bold uppercase text-emerald-400 block">
                          Prévia das Parcelas e Vencimentos
                        </span>
                        <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                          {previewInstallments.map((inst, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between text-xs bg-[#060A12] px-3 py-1.5 rounded-lg border border-slate-800"
                            >
                              <span className="text-slate-300">
                                Parcela {inst.number}/{inst.total}
                              </span>
                              {financeModal.data.installmentRule === 'especifica' ? (
                                <input
                                  type="date"
                                  value={inst.dueDate}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFinanceModal((prev) => {
                                      const arr = [...(prev.data.specificDates || [])];
                                      arr[idx] = val;
                                      return {
                                        ...prev,
                                        data: { ...prev.data, specificDates: arr }
                                      };
                                    });
                                  }}
                                  className="bg-[#0B1221] border border-slate-700 rounded px-2 py-0.5 text-xs font-mono text-cyan-300"
                                />
                              ) : (
                                <span className="font-mono text-cyan-300">{formatDateBR(inst.dueDate)}</span>
                              )}
                              <span className="font-mono font-bold text-emerald-400">
                                {formatCurrencyBRL(inst.value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Observações
                </label>
                <textarea
                  rows={2}
                  value={financeModal.data.notes}
                  onChange={(e) =>
                    setFinanceModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, notes: e.target.value }
                    }))
                  }
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setFinanceModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveFinance'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveFinance' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Lançamento
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE ARQUIVOS E REPOSITÓRIO GITHUB */}
      {/* ========================================== */}
      {repoModal.open && repoModal.data && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-white">
                {repoModal.mode === 'create'
                  ? 'Registrar Repositório e Arquivos'
                  : 'Editar Repositório e Links'}
              </h3>
              <button
                onClick={() => setRepoModal({ open: false, mode: 'create', data: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRepo} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Projeto Relacionado
                  </label>
                  <select
                    value={repoModal.data.projectId}
                    onChange={(e) =>
                      setRepoModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, projectId: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Versão ou Release
                  </label>
                  <input
                    type="text"
                    value={repoModal.data.version}
                    onChange={(e) =>
                      setRepoModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, version: e.target.value }
                      }))
                    }
                    placeholder="v1.0.0"
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    Identificação do Repositório
                  </label>
                  <input
                    type="text"
                    required
                    value={repoModal.data.repoName}
                    onChange={(e) =>
                      setRepoModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, repoName: e.target.value }
                      }))
                    }
                    placeholder="uply-software/nome-do-repo"
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                    URL no GitHub
                  </label>
                  <input
                    type="url"
                    required
                    value={repoModal.data.repoUrl}
                    onChange={(e) =>
                      setRepoModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, repoUrl: e.target.value }
                      }))
                    }
                    className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                  Descrição e Observações
                </label>
                <textarea
                  rows={2}
                  value={repoModal.data.description}
                  onChange={(e) =>
                    setRepoModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value }
                    }))
                  }
                  className="w-full bg-[#070C17] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              {/* Links de arquivos relevantes */}
              <div className="p-3.5 rounded-xl bg-[#060A12] border border-slate-800 space-y-2.5">
                <span className="text-xs font-bold text-cyan-300 block">
                  Links para Arquivos Relevantes (RFCs, Figma, Docs)
                </span>
                <div className="space-y-1.5">
                  {repoModal.data.files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-xs bg-[#0B1221] px-3 py-1.5 rounded-lg">
                      <span className="truncate">{f.title} ({f.url})</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRepoModal((prev) => ({
                            ...prev,
                            data: {
                              ...prev.data,
                              files: prev.data.files.filter((_, idx) => idx !== i)
                            }
                          }))
                        }
                        className="text-rose-400 ml-2"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Título do arquivo"
                    value={newFileTitle}
                    onChange={(e) => setNewFileTitle(e.target.value)}
                    className="sm:col-span-2 bg-[#0B1221] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newFileUrl}
                    onChange={(e) => setNewFileUrl(e.target.value)}
                    className="sm:col-span-2 bg-[#0B1221] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFileTitle.trim() || !newFileUrl.trim()) return;
                      setRepoModal((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          files: [...prev.data.files, { title: newFileTitle.trim(), url: newFileUrl.trim() }]
                        }
                      }));
                      setNewFileTitle('');
                      setNewFileUrl('');
                    }}
                    className="bg-cyan-500/20 text-cyan-300 rounded-lg text-xs font-bold py-1.5"
                  >
                    + Link
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setRepoModal({ open: false, mode: 'create', data: null })}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
  type="submit"
  disabled={loadingAction === 'saveRepo'}
  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-60 text-xs font-bold text-white flex items-center gap-1.5"
>
  {loadingAction === 'saveRepo' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  Salvar Registro
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL DE CONFIRMAÇÃO GLOBAL */}
      {/* ========================================== */}
      {confirmDialog.open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">{confirmDialog.title}</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{confirmDialog.description}</p>
            <div className="flex justify-end gap-2 mt-6">
              <button
  disabled={loadingAction === 'confirmDialog'}
  onClick={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
  className="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-60 text-xs font-semibold text-slate-300"
>
  Cancelar
</button>
<button
  disabled={loadingAction === 'confirmDialog'}
  onClick={async () => {
    if (confirmDialog.onConfirm) {
      setLoadingAction('confirmDialog');
      try {
        await confirmDialog.onConfirm();
      } finally {
        setLoadingAction(null);
      }
    }
    setConfirmDialog((prev) => ({ ...prev, open: false }));
  }}
  className={`px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60 flex items-center gap-1.5 ${
    confirmDialog.variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-500'
      : 'bg-gradient-to-r from-cyan-500 to-blue-600'
  }`}
>
  {loadingAction === 'confirmDialog' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
  {confirmDialog.confirmLabel}
</button>
            </div>
          </div>
        </div>
      )}

      {/* TOASTS FLUTUANTES DISCRETOS */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-xl flex items-center gap-2.5 text-xs font-semibold ${
              t.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/40 text-rose-200'
                : t.type === 'info'
                ? 'bg-[#0B1221]/95 border-cyan-500/40 text-cyan-200'
                : 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
