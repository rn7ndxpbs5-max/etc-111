import { BookOpen, Eye, EyeOff, Inbox, LayoutDashboard, LogOut, Pencil, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { canEditContent } from '../utils/catalogHelpers';

export function AdminFloatingBar() {
  const {
    locale,
    isAuthenticatedAdmin,
    ownerSession,
    user,
    activeAdminRole,
    path,
    navigate,
    editWebsiteMode,
    setEditWebsiteMode,
    previewDraftMode,
    setPreviewDraftMode,
    setAdminMode,
    logout,
  } = useApp();

  // Strictly invisible to public visitors
  if (!isAuthenticatedAdmin) return null;

  const isAr = locale === 'ar';
  const onAdminPage = path.startsWith('/admin');
  const actorLabel = ownerSession ? ownerSession.username : user?.email || 'admin';
  const canEditSite = canEditContent(activeAdminRole);
  const roleLabel =
    activeAdminRole === 'request_manager'
      ? isAr
        ? 'إدارة الطلبات'
        : 'Requests'
      : isAr
        ? 'وضع الإدارة'
        : 'Admin';

  return (
    <div
      className="fixed bottom-4 inset-x-0 z-50 flex justify-center px-3 pointer-events-none"
      role="region"
      aria-label={isAr ? 'شريط وضع الإدارة' : 'Administration toolbar'}
    >
      <div className="pointer-events-auto bg-[#0B1F3A] text-white border border-[#5B21B6]/60 shadow-2xl px-3 sm:px-4 py-2 flex flex-wrap items-center justify-center gap-2 text-xs">
        <div className="flex items-center gap-2 pe-2 sm:border-e border-white/15">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#D8B4FE]">
            {activeAdminRole === 'request_manager' ? (
              <Inbox className="w-3.5 h-3.5" />
            ) : (
              <Shield className="w-3.5 h-3.5" />
            )}
            <span>{roleLabel}</span>
          </span>
          <span className="hidden md:inline text-slate-300 font-mono text-[11px]">
            {actorLabel} ({activeAdminRole || 'staff'})
          </span>
        </div>

        {onAdminPage ? (
          <button
            type="button"
            onClick={() => {
              setAdminMode(true);
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white font-medium cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isAr ? 'عرض الموقع' : 'Website View'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditWebsiteMode(false);
              setAdminMode(true);
              navigate('/admin');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#174A8B] hover:bg-[#2563EB] text-white font-medium cursor-pointer"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>
              {activeAdminRole === 'request_manager'
                ? isAr
                  ? 'لوحة الطلبات'
                  : 'Requests Dashboard'
                : isAr
                  ? 'لوحة الإدارة'
                  : 'Admin View'}
            </span>
          </button>
        )}

        {canEditSite && !onAdminPage && (
          <>
            <button
              type="button"
              onClick={() => {
                setAdminMode(true);
                setEditWebsiteMode(!editWebsiteMode);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-semibold cursor-pointer transition-colors ${
                editWebsiteMode
                  ? 'bg-[#5B21B6] text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>
                {editWebsiteMode
                  ? isAr
                    ? 'إنهاء التعديل'
                    : 'Exit Edit'
                  : isAr
                    ? 'تعديل الموقع'
                    : 'Edit Website'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewDraftMode(!previewDraftMode)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 font-medium cursor-pointer ${
                previewDraftMode ? 'bg-amber-500 text-[#0B1F3A]' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              {previewDraftMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{previewDraftMode ? (isAr ? 'عرض المنشور' : 'Show Live') : (isAr ? 'معاينة المسودات' : 'Preview Drafts')}</span>
            </button>
          </>
        )}

        {canEditSite && (
          <button
            type="button"
            onClick={() => navigate('/insights')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 font-medium cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? 'المعرفة الضريبية' : 'Knowledge'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-600/80 hover:bg-red-600 text-white font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isAr ? 'خروج' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );
}
