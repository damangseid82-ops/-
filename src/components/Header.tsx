import React, { useState } from 'react';
import { Mail, Bell, Shield, User as UserIcon, LogOut, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { User, Notification, Role } from '../types';

interface HeaderProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  notifications: Notification[];
  onMarkNotificationRead: (id: string) => void;
  users: User[];
}

export default function Header({
  currentUser,
  onUserChange,
  notifications,
  onMarkNotificationRead,
  users,
}: HeaderProps) {
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleUserSelect = (user: User) => {
    onUserChange(user);
    setShowUserDropdown(false);
  };

  const getRoleLabel = (role: Role) => {
    switch (role) {
      case 'admin': return 'Administrateur (DPO)';
      case 'registraire': return 'Registraire (Accueil)';
      case 'secretaire': return 'Secrétaire';
      case 'auditeur': return 'Auditeur Conformité';
      default: return role;
    }
  };

  const getRoleBadgeColor = (role: Role) => {
    switch (role) {
      case 'admin': return 'bg-red-50 text-red-700 border-red-200';
      case 'registraire': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'secretaire': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'auditeur': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'success': return <CheckCircle className="h-4 w-4 text-emerald-500" />;
      default: return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <header id="app-header" className="sticky top-0 z-30 w-full border-b border-gray-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform hover:scale-105">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-sans font-semibold tracking-tight text-slate-900 text-sm sm:text-base">
              Gestion des Courriers
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Système de Suivi & Code-barres
            </p>
          </div>
        </div>

        {/* Action Widgets */}
        <div className="flex items-center gap-3">
          
          {/* RBAC Active Role Indicator */}
          <div className="hidden items-center gap-1.5 md:flex">
            <span className="text-xs text-slate-400">Rôle actif :</span>
            <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium ${getRoleBadgeColor(currentUser.role)}`}>
              <Shield className="mr-1 h-3.5 w-3.5" />
              {getRoleLabel(currentUser.role)}
            </span>
          </div>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              id="btn-bell"
              type="button"
              onClick={() => {
                setShowBellDropdown(!showBellDropdown);
                setShowUserDropdown(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus:outline-none transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 font-mono text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showBellDropdown && (
              <div
                id="bell-dropdown"
                className="absolute right-0 mt-2.5 w-80 origin-top-right rounded-xl border border-gray-100 bg-white p-2 shadow-lg ring-1 ring-black/5 focus:outline-none"
              >
                <div className="border-b border-gray-50 px-3 py-2 pb-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Notifications et Alertes</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 font-mono text-[9px] font-semibold text-red-600">
                        {unreadCount} urgentes
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1 max-h-60 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">Aucune notification.</p>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`flex gap-3 rounded-lg p-2.5 transition-colors hover:bg-slate-50 ${!notif.read ? 'bg-slate-50/70' : ''}`}
                      >
                        <div className="mt-0.5 shrink-0">{getNotificationIcon(notif.type)}</div>
                        <div className="flex-1">
                          <h4 className={`text-xs ${!notif.read ? 'font-medium text-slate-900' : 'text-slate-600'}`}>
                            {notif.title}
                          </h4>
                          <p className="mt-0.5 text-[11px] leading-normal text-slate-400">
                            {notif.message}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="font-mono text-[9px] text-slate-400">
                              {new Date(notif.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {!notif.read && (
                              <button
                                type="button"
                                onClick={() => onMarkNotificationRead(notif.id)}
                                className="font-sans text-[10px] font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                              >
                                Marquer comme lu
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Selector & RBAC Simulation Drawer */}
          <div className="relative">
            <button
              id="btn-user-menu"
              type="button"
              onClick={() => {
                setShowUserDropdown(!showUserDropdown);
                setShowBellDropdown(false);
              }}
              className="flex items-center gap-2 rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 focus:outline-none transition-colors"
            >
              <div className="flex h-6.5 w-6.5 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                <UserIcon className="h-3.5 w-3.5" />
              </div>
              <span className="hidden text-xs font-medium text-slate-700 sm:block">{currentUser.name}</span>
            </button>

            {showUserDropdown && (
              <div
                id="user-dropdown"
                className="absolute right-0 mt-2.5 w-72 origin-top-right rounded-xl border border-gray-100 bg-white p-2 shadow-lg ring-1 ring-black/5 focus:outline-none"
              >
                <div className="border-b border-gray-100 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-800">{currentUser.name}</p>
                  <p className="font-mono text-[9px] text-slate-400">{currentUser.email}</p>
                  <p className="mt-1 text-[10px] text-slate-500">Service : {currentUser.department}</p>
                </div>
                
                <div className="px-3 py-2 max-h-[280px] overflow-y-auto">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Changer de compte actif
                  </span>
                  
                  <div className="mt-1.5 space-y-1">
                    {(users || []).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          if (!u.active) {
                            alert(`Le compte de ${u.name} est désactivé. Veuillez le réactiver dans l'onglet Paramètres.`);
                            return;
                          }
                          handleUserSelect(u);
                        }}
                        className={`flex w-full flex-col rounded-lg px-2.5 py-1.5 text-left transition-colors ${currentUser.id === u.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-700'}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-semibold">{u.name}</span>
                          <span className={`text-[8.5px] font-mono uppercase px-1 rounded ${currentUser.id === u.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            {u.role}
                          </span>
                        </div>
                        <div className="flex items-center justify-between w-full mt-0.5 text-[9px] opacity-85">
                          <span>{u.department}</span>
                          {!u.active && (
                            <span className="text-[8px] font-bold text-red-650 bg-red-50 border border-red-200 px-1 rounded">
                              Désactivé
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
      
      {/* Mobile RBAC banner alert */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-amber-50/50 px-4 py-1.5 md:hidden">
        <span className="flex items-center text-[11px] text-amber-800">
          <Shield className="mr-1 h-3.5 w-3.5 shrink-0" />
          Rôle actif : {getRoleLabel(currentUser.role)}
        </span>
        <button
          type="button"
          onClick={() => setShowUserDropdown(true)}
          className="text-[10px] font-bold text-indigo-700 underline"
        >
          Changer
        </button>
      </div>
    </header>
  );
}
