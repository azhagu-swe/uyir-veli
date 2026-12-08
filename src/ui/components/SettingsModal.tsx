import React from 'react';
import { Check, Globe, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { Language } from '../../types/index.ts';
import { Modal } from './Modal.tsx';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{
  id: Language;
  nativeLabel: string;
  badge: string;
}> = [
  { id: 'ta', nativeLabel: 'தமிழ்', badge: 'TA' },
  { id: 'en', nativeLabel: 'English', badge: 'EN' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { lang, setLang, resetToBrowserLanguage, t } = useI18n();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t.settings.title}
      closeLabel={t.app.close}
      maxWidthClass="max-w-md"
    >
      <div className="p-5 space-y-5">
        <section aria-labelledby="settings-language-heading">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
            <h4
              id="settings-language-heading"
              className="text-sm font-bold text-stone-900"
            >
              {t.settings.languageHeading}
            </h4>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
            {t.settings.languageDesc}
          </p>

          <div
            role="radiogroup"
            aria-labelledby="settings-language-heading"
            className="mt-4 space-y-2.5"
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = lang === option.id;
              const titleText =
                option.id === 'ta'
                  ? t.settings.tamilOption
                  : t.settings.englishOption;
              const subText =
                option.id === 'ta'
                  ? t.settings.tamilSub
                  : t.settings.englishSub;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setLang(option.id)}
                  className={`tactile-press w-full text-left rounded-xl border p-4 flex items-center justify-between gap-3 min-h-[68px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    selected
                      ? 'border-brand bg-emerald-50/50 ring-1 ring-brand'
                      : 'border-stone-200 bg-white hover:border-stone-400'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-surface px-2 py-0.5 text-[11px] font-bold text-stone-700">
                        {option.badge}
                      </span>
                      <span className="text-sm sm:text-base font-bold text-stone-900">
                        {titleText}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                      {subText}
                    </p>
                  </div>

                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full shrink-0 border ${
                      selected
                        ? 'border-brand bg-brand text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-stone-500 leading-relaxed">
            {t.settings.autoDetectHint}
          </p>
          <button
            type="button"
            onClick={resetToBrowserLanguage}
            className="tactile-press inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-surface px-3 py-2 text-xs font-semibold text-stone-700 hover:border-brand hover:text-brand whitespace-nowrap shrink-0 min-h-[38px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.settings.resetLanguage}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
