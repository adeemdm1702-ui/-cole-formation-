import React, { useState } from 'react';
import { Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { ROLE_DEFINITIONS, translations } from '../../i18n/translations';
import { formatDate } from '../../utils/format';
import type { Announcement, CampusId } from '../../types';

export const AnnouncementsView: React.FC = () => {
  const { db, lang, role, addAnnouncement, updateAnnouncement, deleteAnnouncement, pushToast } = useApp();
  const canDelete = ROLE_DEFINITIONS[role].canDelete;
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    titleAr: '',
    titleFr: '',
    summaryAr: '',
    summaryFr: '',
    campusId: 'all' as CampusId | 'all',
    specialtyId: 'all',
    tag: 'offer' as Announcement['tag'],
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleAr.trim() || !form.summaryAr.trim()) return;
    addAnnouncement({
      title: { ar: form.titleAr.trim(), fr: form.titleFr.trim() || form.titleAr.trim() },
      summary: { ar: form.summaryAr.trim(), fr: form.summaryFr.trim() || form.summaryAr.trim() },
      campusId: form.campusId,
      specialtyId: form.specialtyId,
      tag: form.tag,
      publishDate: new Date().toISOString().slice(0, 10),
      active: true,
      showOnWebsite: true,
    });
    setShowAdd(false);
    setForm({ ...form, titleAr: '', titleFr: '', summaryAr: '', summaryFr: '' });
    pushToast(lang === 'ar' ? 'تم نشر الإعلان وتحديث الموقع مباشرة.' : 'Annonce publiée sur le site.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          {lang === 'ar'
            ? 'الإعلانات المفعلة هنا تظهر مباشرة في قسم «العروض والإعلانات» على الموقع الرئيسي.'
            : 'Les annonces actives ici apparaissent en direct dans la section Offres du site web.'}
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-md bg-[#060D1A] px-4 py-2 text-xs font-semibold text-[#DFBE6F] hover:bg-[#0F2039] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إضافة عرض / إعلان' : 'Nouvelle annonce'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {db.announcements.map((ann) => (
          <div key={ann.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono-tabular">{formatDate(ann.publishDate, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>{ann.campusId === 'all' ? (lang === 'ar' ? 'المقرين' : 'Les 2 centres') : db.campuses.find((c) => c.id === ann.campusId)?.name[lang]}</span>
              </div>
              <h3 className="text-base font-bold text-[#060D1A]">{ann.title[lang]}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{ann.summary[lang]}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  updateAnnouncement(ann.id, { showOnWebsite: !ann.showOnWebsite })
                }
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                  ann.showOnWebsite
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {ann.showOnWebsite ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{ann.showOnWebsite ? (lang === 'ar' ? 'بالموقع' : 'Visible') : (lang === 'ar' ? 'مخفي' : 'Masqué')}</span>
              </button>
              {canDelete && (
                <button type="button" onClick={() => deleteAnnouncement(ann.id)} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submit} className="w-full max-w-lg rounded-xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#060D1A]">{lang === 'ar' ? 'إعلان أو عرض جديد' : 'Nouvelle annonce'}</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1"><span className="font-medium">{lang === 'ar' ? 'العنوان بالعربية' : 'Titre (AR)'} *</span><input required value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <label className="block space-y-1"><span className="font-medium">{lang === 'ar' ? 'العنوان بالفرنسية' : 'Titre (FR)'}</span><input value={form.titleFr} onChange={(e) => setForm({ ...form, titleFr: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <label className="block space-y-1"><span className="font-medium">{lang === 'ar' ? 'التفاصيل بالعربية' : 'Description (AR)'} *</span><textarea required rows={3} value={form.summaryAr} onChange={(e) => setForm({ ...form, summaryAr: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1"><span className="font-medium">{translations[lang].admin.common.campus}</span><select value={form.campusId} onChange={(e) => setForm({ ...form, campusId: e.target.value as CampusId | 'all' })} className="w-full rounded border border-slate-300 px-3 py-2"><option value="all">{lang === 'ar' ? 'المقرين' : 'Tous'}</option>{db.campuses.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}</select></label>
                <label className="block space-y-1"><span className="font-medium">{translations[lang].admin.common.specialty}</span><select value={form.specialtyId} onChange={(e) => setForm({ ...form, specialtyId: e.target.value })} className="w-full rounded border border-slate-300 px-3 py-2"><option value="all">{lang === 'ar' ? 'الكل' : 'Toutes'}</option>{db.specialties.map((s) => <option key={s.id} value={s.id}>{s.name[lang]}</option>)}</select></label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-slate-300 px-4 py-2 text-xs cursor-pointer">{translations[lang].admin.common.cancel}</button>
              <button type="submit" className="rounded bg-[#060D1A] px-5 py-2 text-xs font-semibold text-[#DFBE6F] cursor-pointer">{translations[lang].admin.common.save}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
