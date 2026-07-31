import React, { useState } from 'react';
import { AppUser, GroupSede, UserRole } from '../types';
import {
  X,
  Users,
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Building,
  Mail,
  Key,
  Trash2,
  Edit3,
  CheckCircle2,
  Copy,
  Check,
  Search,
  Lock,
  UserX,
  UserCheck,
} from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  usersList: AppUser[];
  onSaveUsers: (users: AppUser[]) => void;
  groups: GroupSede[];
  currentUser: AppUser;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  usersList,
  onSaveUsers,
  groups,
  currentUser,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New / Edit User Form State
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
    assignedSedes: string[];
  }>({
    name: '',
    email: '',
    password: '123456',
    role: 'user',
    assignedSedes: ['all'],
  });

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setFormData({
      name: '',
      email: '',
      password: '123456',
      role: 'user',
      assignedSedes: ['all'],
    });
    setEditingUserId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (user: AppUser) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: user.password || '123456',
      role: user.role,
      assignedSedes: user.assignedSedes || ['all'],
    });
    setEditingUserId(user.id);
    setIsAdding(true);
  };

  const handleToggleSede = (sedeId: string) => {
    if (sedeId === 'all') {
      setFormData((prev) => ({ ...prev, assignedSedes: ['all'] }));
      return;
    }

    setFormData((prev) => {
      let current = prev.assignedSedes.filter((id) => id !== 'all');
      if (current.includes(sedeId)) {
        current = current.filter((id) => id !== sedeId);
        if (current.length === 0) current = ['all'];
      } else {
        current.push(sedeId);
      }
      return { ...prev, assignedSedes: current };
    });
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.name.trim()) return;

    if (editingUserId) {
      // Update existing user
      const updated = usersList.map((u) =>
        u.id === editingUserId
          ? {
              ...u,
              name: formData.name.trim(),
              email: formData.email.trim(),
              password: formData.password.trim() || '123456',
              role: formData.role,
              assignedSedes: formData.assignedSedes,
            }
          : u
      );
      onSaveUsers(updated);
    } else {
      // Create new user
      const newUser: AppUser = {
        id: `user_${Date.now()}`,
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password.trim() || '123456',
        role: formData.role,
        assignedSedes: formData.assignedSedes,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      onSaveUsers([...usersList, newUser]);
    }

    setIsAdding(false);
    setEditingUserId(null);
  };

  const handleToggleStatus = (userId: string) => {
    if (userId === currentUser.id) return; // cannot suspend yourself
    const updated = usersList.map((u) =>
      u.id === userId
        ? { ...u, status: (u.status === 'active' ? 'suspended' : 'active') as 'active' | 'suspended' }
        : u
    );
    onSaveUsers(updated);
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser.id) return; // cannot delete yourself
    if (window.confirm('¿Estás seguro de eliminar este usuario del sistema?')) {
      const updated = usersList.filter((u) => u.id !== userId);
      onSaveUsers(updated);
    }
  };

  const handleCopyCredentials = (user: AppUser) => {
    const text = `Credenciales PowerDiagnostix:\nUsuario: ${user.email}\nContraseña: ${
      user.password || '123456'
    }\nRol: ${user.role === 'admin' ? 'Administrador' : 'Analista / Usuario'}\nEnlace: ${
      window.location.origin
    }`;
    navigator.clipboard.writeText(text);
    setCopiedId(user.id);
    setTimeout(() => setCopiedId(null), 3000);
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-4xl w-full text-white shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-black p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-400/10 border border-yellow-400/30 rounded-xl flex items-center justify-center text-yellow-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg text-white flex items-center gap-2">
                <span>Gestión de Usuarios & Permisos Multi-Sede</span>
                <span className="bg-yellow-400/20 text-yellow-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-yellow-400/30">
                  ADMIN PANEL
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Asigna accesos a tu equipo de ingenieros, analistas y supervisores por fundo/sede.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Action Bar */}
          {!isAdding && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre o correo..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-yellow-400"
                />
              </div>

              {/* Add New User Button */}
              <button
                onClick={handleStartAdd}
                className="bg-yellow-400 hover:bg-yellow-300 text-black font-black px-4 py-2 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <UserPlus className="w-4 h-4 text-black" />
                <span>ASIGNAR NUEVO USUARIO +</span>
              </button>
            </div>
          )}

          {/* ADD / EDIT FORM */}
          {isAdding && (
            <form onSubmit={handleSaveUser} className="bg-zinc-950 border border-yellow-500/40 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="font-extrabold text-sm text-yellow-400 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-yellow-400" />
                  <span>{editingUserId ? 'Editar Usuario' : 'Asignar Nuevo Usuario'}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-300">Nombre Completo</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ej: Ing. Roberto Mendoza"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-400"
                    required
                  />
                </div>

                {/* Username / Email */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-300">Usuario / Correo</label>
                  <input
                    type="text"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ej: admin o usuario"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-400"
                    required
                  />
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-300 flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-yellow-400" />
                    <span>Contraseña</span>
                  </label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="ej: 123456"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-yellow-400 font-mono font-bold placeholder-zinc-600 focus:outline-none focus:border-yellow-400"
                    required
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Rol & Permisos</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setFormData({ ...formData, role: 'admin' })}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.role === 'admin'
                        ? 'bg-yellow-400/10 border-yellow-400 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-yellow-400">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Administrador</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">Acceso total a todas las sedes, gestión de usuarios y configuraciones.</p>
                  </div>

                  <div
                    onClick={() => setFormData({ ...formData, role: 'user' })}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.role === 'user'
                        ? 'bg-blue-500/10 border-blue-400 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-blue-400">
                      <Users className="w-4 h-4" />
                      <span>Usuario / Analista de Campo</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">Acceso focalizado para auditar y registrar datos en sus sedes asignadas.</p>
                  </div>
                </div>
              </div>

              {/* Assigned Sedes Selector */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Sedes y Fundos Asignados</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {/* All Sedes Option */}
                  <label
                    onClick={() => handleToggleSede('all')}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                      formData.assignedSedes.includes('all')
                        ? 'bg-yellow-400 text-black border-yellow-400'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.assignedSedes.includes('all')}
                      onChange={() => {}}
                      className="hidden"
                    />
                    <span>⭐ TODAS LAS SEDES (Acceso Total)</span>
                  </label>

                  {/* Individual Groups */}
                  {groups.map((g) => {
                    const isChecked = formData.assignedSedes.includes(g.id);
                    return (
                      <label
                        key={g.id}
                        onClick={() => handleToggleSede(g.id)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                          isChecked && !formData.assignedSedes.includes('all')
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="hidden"
                        />
                        <span className="truncate">{g.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold px-4 py-2 rounded-xl text-xs uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-300 text-black font-black px-5 py-2 rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-md"
                >
                  {editingUserId ? 'Guardar Cambios' : 'Registrar Usuario'}
                </button>
              </div>
            </form>
          )}

          {/* USERS LIST TABLE */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider">
              Usuarios Registrados ({filteredUsers.length})
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {filteredUsers.map((user) => {
                const isAdmin = user.role === 'admin';
                const isCurrent = user.id === currentUser.id;
                const assignedSedeNames = user.assignedSedes.includes('all')
                  ? ['Todas las Sedes']
                  : groups
                      .filter((g) => user.assignedSedes.includes(g.id))
                      .map((g) => g.name);

                return (
                  <div
                    key={user.id}
                    className={`bg-zinc-950 border p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                      user.status === 'suspended'
                        ? 'border-red-900/50 opacity-60'
                        : isAdmin
                        ? 'border-yellow-500/30 bg-gradient-to-r from-amber-950/20 to-zinc-950'
                        : 'border-zinc-800'
                    }`}
                  >
                    {/* User Info */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                          isAdmin ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'
                        }`}
                      >
                        {user.name.substring(0, 2).toUpperCase()}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-white">{user.name}</span>
                          {isCurrent && (
                            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-500/30">
                              TU SESIÓN
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full border uppercase ${
                              isAdmin
                                ? 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30'
                                : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            }`}
                          >
                            {isAdmin ? 'ADMINISTRADOR' : 'USUARIO / ANALISTA'}
                          </span>
                          {user.status === 'suspended' && (
                            <span className="bg-red-500/20 text-red-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-500/30">
                              SUSPENDIDO
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-zinc-400 flex items-center gap-2 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-zinc-500" />
                            <strong className="text-zinc-200">Usuario:</strong> {user.email}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 px-2 py-0.5 rounded font-mono font-bold text-[11px]">
                            <Key className="w-3 h-3 text-yellow-400" />
                            <span>Contraseña: {user.password || '123456'}</span>
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-zinc-300 font-medium">
                            <Building className="w-3 h-3 text-yellow-400" />
                            {assignedSedeNames.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        onClick={() => handleCopyCredentials(user)}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Copiar credenciales"
                      >
                        {copiedId === user.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 text-[11px]">¡Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-zinc-400" />
                            <span className="text-[11px]">Credenciales</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleStartEdit(user)}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 p-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                        title="Editar usuario"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-yellow-400" />
                      </button>

                      {!isCurrent && (
                        <>
                          <button
                            onClick={() => handleToggleStatus(user.id)}
                            className={`p-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                              user.status === 'suspended'
                                ? 'bg-emerald-950 border-emerald-800 text-emerald-400 hover:bg-emerald-900'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-red-400'
                            }`}
                            title={user.status === 'suspended' ? 'Reactivar cuenta' : 'Suspender acceso'}
                          >
                            {user.status === 'suspended' ? (
                              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <UserX className="w-3.5 h-3.5 text-zinc-400" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="bg-zinc-900 hover:bg-red-950 border border-zinc-800 hover:border-red-800 text-zinc-400 hover:text-red-400 p-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                            title="Eliminar usuario"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-zinc-950 p-4 border-t border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-yellow-400 hover:bg-yellow-300 text-black font-black px-6 py-2 rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-md"
          >
            Aceptar & Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
