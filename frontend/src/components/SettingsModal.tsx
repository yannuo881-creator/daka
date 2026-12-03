import { useState } from 'react';
import { X, Server, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import {
  getSavedServerUrl,
  saveServerUrl,
  testServerConnection,
  isNativeApp,
} from '../services/api';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function SettingsModal({ open, onClose, onSaved }: SettingsModalProps) {
  const [url, setUrl] = useState(() => getSavedServerUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'ok' | 'fail' | null>(null);

  if (!open) return null;

  const handleTest = async () => {
    if (!url.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const ok = await testServerConnection(url);
      setTestResult(ok ? 'ok' : 'fail');
    } catch {
      setTestResult('fail');
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    saveServerUrl(url);
    onSaved();
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <div className="modal-sheet__header">
          <div className="modal-sheet__title">
            <Server size={18} />
            <h2 id="settings-title">同步与服务器设置</h2>
          </div>
          <button
            type="button"
            className="modal-sheet__close"
            onClick={onClose}
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-sheet__desc">
          {isNativeApp()
            ? '移动端 App 默认使用本地存储。如需同步到自建后端，请填写服务器地址（如 http://192.168.1.10:3000）；留空则仅使用本地存储。'
            : '网页端默认通过同源 /api 接口同步。如需连接其他后端地址，可在此指定；留空则恢复默认。'}
        </p>

        <label className="modal-sheet__label" htmlFor="server-url-input">
          后端服务器地址
        </label>
        <div className="modal-sheet__input-row">
          <input
            id="server-url-input"
            type="url"
            className="modal-sheet__input"
            placeholder="http://192.168.1.100:3000"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setTestResult(null);
            }}
          />
          <button
            type="button"
            className="modal-sheet__test-btn"
            onClick={handleTest}
            disabled={testing || !url.trim()}
          >
            {testing ? <Loader2 size={15} className="spin" /> : '测试'}
          </button>
        </div>

        {testResult === 'ok' && (
          <p className="modal-sheet__feedback is-ok">
            <CheckCircle2 size={14} /> 连接成功，接口响应正常
          </p>
        )}
        {testResult === 'fail' && (
          <p className="modal-sheet__feedback is-fail">
            <AlertCircle size={14} /> 无法连接该地址，请检查网络或跨域配置
          </p>
        )}

        <div className="modal-sheet__actions">
          <button
            type="button"
            className="modal-sheet__btn modal-sheet__btn--ghost"
            onClick={() => {
              setUrl('');
              saveServerUrl('');
              onSaved();
              onClose();
            }}
          >
            恢复默认
          </button>
          <button
            type="button"
            className="modal-sheet__btn modal-sheet__btn--primary"
            onClick={handleSave}
          >
            保存并刷新
          </button>
        </div>
      </div>
    </div>
  );
}
