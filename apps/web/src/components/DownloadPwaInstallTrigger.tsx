'use client';

import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { InstallAppModal, useInstallPwa } from './InstallAppModal';

export function DownloadPwaInstallTrigger(): React.ReactElement {
  const [modalOpen, setModalOpen] = useState(false);
  const { canNativeInstall, isIos, installedJustNow, triggerNativeInstall } = useInstallPwa();

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-5 py-3.5 text-sm font-semibold text-sky-200 transition hover:border-sky-300/70 hover:bg-sky-500/25 hover:text-white"
      >
        <Smartphone className="h-4 w-4" />
        <span>
          {canNativeInstall ? '1-Click Install Web / Mobile PWA' : 'Install PWA (iOS · Android · macOS)'}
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
