'use client';

import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { InstallAppModal, useInstallPwa } from './InstallAppModal';

export function DownloadPwaInstallTrigger(): React.ReactElement {
  const { dict } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const { canNativeInstall, isIos, installedJustNow, triggerNativeInstall } = useInstallPwa();

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
      >
        <Smartphone className="h-4 w-4" />
        <span>
          {canNativeInstall ? dict.installModal.triggerNative : dict.installModal.triggerFallback}
        </span>
      </button>

      <InstallAppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        canNativeInstall={canNativeInstall}
        isIos={isIos}
        installedJustNow={installedJustNow}
        onTriggerNativeInstall={triggerNativeInstall}
      />
    </>
  );
}
