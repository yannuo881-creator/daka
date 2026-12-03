import { HeartPulse, Settings2, Cloud, HardDrive } from 'lucide-react';
import type { StorageMode } from '../types/log';

interface HeaderProps {
  dateLabel: string;
  mode: StorageMode;
  onOpenSettings: () => void;
}

export function Header({ dateLabel, mode, onOpenSettings }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo" aria-hidden="true">
          <HeartPulse size={20} strokeWidth={2.4} />
        </div>
        <div className="header__titles">
          <strong className="header__title">达卡健康</strong>
          <span className={`header__mode ${mode === 'remote' ? 'is-remote' : 'is-local'}`}>
            {mode === 'remote' ? (
              <>
                <Cloud size={11} /> 云端同步
              </>
            ) : (
              <>
                <HardDrive size={11} /> 本地存储
              </>
            )}
          </span>
        </div>
      </div>

      <div className="header__actions">
        <span className="header__date">{dateLabel}</span>
        <button
          type="button"
          className="header__settings-btn"
          onClick={onOpenSettings}
          aria-label="服务器与同步设置"
          title="服务器与同步设置"
        >
          <Settings2 size={18} />
        </button>
      </div>
    </header>
  );
}
