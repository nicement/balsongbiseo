import React, { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, Check, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  serverHasKey?: boolean;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  serverHasKey = false,
}) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setInputKey(apiKey);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(inputKey.trim());
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  const handleClear = () => {
    setInputKey('');
    onSaveApiKey('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-neutral-300 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 bg-neutral-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-neutral-950 font-bold flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Google Gemini API 키 설정</h2>
              <p className="text-xs text-neutral-400">
                AI Vision 사진 분석에 사용할 본인의 Gemini API 키를 등록합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4">
          {/* Status info */}
          <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-700 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-neutral-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>보안 안내 및 저장 위치</span>
            </div>
            <p>
              입력하신 API 키는 이 브라우저(로컬 스토리지)에만 저장되며, 사진은 이 키로 Google Gemini에 직접 전송됩니다.
            </p>
            <p className="text-amber-800 font-medium">
              ⚠️ 무료 키로 보낸 사진은 Google이 서비스 개선에 활용하고 사람이 검토할 수 있습니다. 고객 이름·전화번호·주소가 담긴 사진은 결제가 설정된(유료) 키 사용을 권장합니다.
            </p>
            <p>
              🔒 키가 유출되어도 다른 곳에서 쓰이지 않도록, Google Cloud 콘솔의 API 키 설정에서 <strong>웹사이트 제한</strong>에 <code className="font-mono break-all">{window.location.origin}/*</code> 을 등록해 두세요.
            </p>
            {serverHasKey && (
              <p className="text-emerald-700 font-medium">
                💡 서버에 기본 공용 키가 등록되어 있어 키를 비워두셔도 작동할 수 있으나, 본인 전용 할당량을 원하시면 키를 직접 입력하세요.
              </p>
            )}
          </div>

          {/* Key Input */}
          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-bold text-neutral-800">
              Gemini API Key (AIzaSy...)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy로 시작하는 키를 붙여넣으세요"
                className="w-full pl-3.5 pr-24 py-2.5 text-sm font-mono text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-2 text-neutral-500 hover:text-neutral-700 rounded transition-colors"
                  title={showKey ? '가리기' : '보기'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {inputKey && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-xs font-semibold text-neutral-600 hover:text-red-600 px-2 py-2 rounded transition-colors"
                  >
                    삭제
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Link to get key */}
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-neutral-500">API 키가 없으신가요?</span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 hover:underline"
            >
              <span>Google AI Studio에서 키 무료 발급</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2.5 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>저장 완료!</span>
                </>
              ) : (
                <span>API 키 저장하기</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
