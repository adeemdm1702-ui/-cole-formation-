import React, { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { useApp } from '../../data/store';
import { formatDzd } from '../../utils/format';

export const SpecialtiesView: React.FC = () => {
  const { db, lang, updateSpecialty, addSpecialtyModule, pushToast } = useApp();
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [nameAr, setNameAr] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [descAr, setDescAr] = useState('');

  const handleAddModule = (e: React.FormEvent, spId: string) => {
    e.preventDefault();
    if (!nameAr.trim()) return;
    addSpecialtyModule(spId, nameAr.trim(), nameFr.trim() || nameAr.trim(), descAr.trim(), descAr.trim());
    setNameAr('');
    setNameFr('');
    setDescAr('');
    setAddingTo(null);
    pushToast(lang === 'ar' ? 'تمت إضافة الوحدة وتحديث الموقع.' : 'Module ajouté et site mis à jour.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {db.specialties.map((sp) => (
        <div key={sp.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#9A7422]">{sp.code}</p>
              <h3 className="text-lg font-bold text-[#060D1A]">{sp.name[lang]}</h3>
              <p className="text-xs text-slate-500 mt-1">{sp.scheduleType[lang]}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                updateSpecialty(sp.id, { publishedOnSite: !sp.publishedOnSite });
                pushToast(lang === 'ar' ? 'تم تحديث ظهور التخصص على الموقع.' : 'Visibilité mise à jour.', 'info');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                sp.publishedOnSite
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {sp.publishedOnSite ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{sp.publishedOnSite ? (lang === 'ar' ? 'ظاهر بالموقع' : 'Publié') : (lang === 'ar' ? 'مخفي' : 'Masqué')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
            <span className="text-slate-600">{lang === 'ar' ? 'السعر التجريبي المرجعي:' : 'Tarif démo :'}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular font-bold text-[#060D1A]">
                {formatDzd(sp.demoTuitionDzd, lang)}
              </span>
              <input
                type="number"
                defaultValue={sp.demoTuitionDzd}
                onBlur={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0 && val !== sp.demoTuitionDzd) {
                    updateSpecialty(sp.id, { demoTuitionDzd: val });
                    pushToast(lang === 'ar' ? 'تم تحديث السعر التجريبي.' : 'Tarif démo mis à jour.', 'info');
                  }
                }}
                className="w-24 rounded border border-slate-300 bg-white px-2 py-1 font-mono-tabular text-xs"
                aria-label="Tuition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              {lang === 'ar' ? `الوحدات (${sp.modules.length})` : `Modules (${sp.modules.length})`}
            </p>
            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {sp.modules.map((m) => (
                <li key={m.id} className="px-3 py-2 text-xs text-slate-700">
                  {m.name[lang]}
                </li>
              ))}
            </ul>
          </div>

          {addingTo === sp.id ? (
            <form onSubmit={(e) => handleAddModule(e, sp.id)} className="space-y-2 border-t border-slate-100 pt-3">
              <input
                required
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder={lang === 'ar' ? 'اسم الوحدة بالعربية' : 'Nom du module (AR)'}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                value={nameFr}
                onChange={(e) => setNameFr(e.target.value)}
                placeholder={lang === 'ar' ? 'الاسم بالفرنسية (اختياري)' : 'Nom du module (FR)'}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                value={descAr}
                onChange={(e) => setDescAr(e.target.value)}
                placeholder={lang === 'ar' ? 'وصف مختصر' : 'Description courte'}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAddingTo(null)} className="px-3 py-1 text-xs text-slate-500 cursor-pointer">
                  {lang === 'ar' ? 'إلغاء' : 'Annuler'}
                </button>
                <button type="submit" className="rounded bg-[#060D1A] px-3 py-1 text-xs font-semibold text-[#DFBE6F] cursor-pointer">
                  {lang === 'ar' ? 'إضافة' : 'Ajouter'}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTo(sp.id)}
              className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إضافة وحدة جديدة' : 'Ajouter un module'}</span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
