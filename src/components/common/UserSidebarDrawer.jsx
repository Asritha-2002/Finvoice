import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileStack, FileText, LayoutDashboard, LogOut, Menu, User } from 'lucide-react';

const UserSidebarDrawer = ({
  isOpen,
  onClose,
  userName,
  myReportsPath = '/reports',
  onLogout,
  onGenerateReport,
}) => {
  const location = useLocation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-label="Close sidebar backdrop"
      />

      <aside className="absolute right-0 top-0 h-full w-[320px] bg-white shadow-2xl border-l border-gray-200 flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
              <User className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900">Menu</div>
              <div className="text-xs text-gray-500 truncate max-w-[200px]">{userName || 'User'}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-center"
            aria-label="Close sidebar"
          >
            <Menu className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-auto">
          {location.pathname !== '/profile' && (
            <Link
              to="/profile"
              onClick={onClose}
              className="w-full px-4 py-3 rounded-xl hover:bg-gray-50 border border-gray-200 bg-white transition-colors flex items-center gap-3"
            >
              <User className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium text-gray-900">My Profile</span>
            </Link>
          )}

          {location.pathname !== '/drafts' && (
            <Link
              to="/drafts"
              onClick={onClose}
              className="w-full px-4 py-3 rounded-xl hover:bg-gray-50 border border-gray-200 bg-white transition-colors flex items-center gap-3"
            >
              <FileText className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium text-gray-900">Drafts</span>
            </Link>
          )}

          {location.pathname !== '/dashboard' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGenerateReport?.();
              }}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 border border-gray-200 bg-white transition-colors flex items-center gap-3"
            >
              <LayoutDashboard className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium text-gray-900">Generate Report</span>
            </button>
          )}

          {location.pathname !== myReportsPath && (
            <Link
              to={myReportsPath}
              onClick={onClose}
              className="w-full px-4 py-3 rounded-xl hover:bg-gray-50 border border-gray-200 bg-white transition-colors flex items-center gap-3"
            >
              <FileStack className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium text-gray-900">My Reports</span>
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout?.();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default UserSidebarDrawer;