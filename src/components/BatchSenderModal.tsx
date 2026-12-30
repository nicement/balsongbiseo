import React, { useState, useEffect } from 'react';
import { X, Users, Check, Building, Phone, Sparkles } from 'lucide-react';
import { formatKoreanPhoneNumber } from '../utils/validation';

interface BatchSenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (senderName: string, senderPhone: string) => void;
  initialSenderName?: string;
  initialSenderPhone?: string;
  defaultStoreName?: string;
  totalCount: number;
}

export const BatchSenderModal: React.FC<BatchSenderModalProps> = ({
  isOpen,
  onClose,
  onApply,
  initialSenderName = '',
  initialSenderPhone = '',
  defaultStoreName = '',
  totalCount,
}) => {
  const [senderName, setSenderName] = useState(initialSenderName);
  const [senderPhone, setSenderPhone] = useState(initialSenderPhone);

  // Sync initial values when modal opens
  useEffect(() => {
    if (isOpen) {
      setSenderName(initialSenderName || '');
      setSenderPhone(initialSenderPhone || '');
    }
  }, [isOpen, initialSenderName, initialSenderPhone, defaultStoreName]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() && !senderPhone.trim()) {
      return;
    }
    onApply(senderName.trim(), formatKoreanPhoneNumber(senderPhone.trim()));
    onClose();
  };

  const handleUseStoreName = () => {
    if (defaultStoreName) {
      setSenderName(defaultStoreName);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-neutral-300 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 bg-neutral-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-neutral-950 font-bold flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">보내는 분 일괄 입력</h2>
              <p className="text-xs text-neutral-400">
                총 {totalCount}건의 모든 배송지에 동일하게 적용됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600 leading-relaxed">
            💡 택배를 보내는 농원·상점·발송인의 정보를 한 번만 입력하시면, 등록된 <strong>{totalCount}명의 모든 고객 송장에 동일하게 일괄 반영</strong>됩니다.
          </div>

          <div className="space-y-3.5">
            {/* Sender Name */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs sm:text-sm font-bold text-neutral-800 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-neutral-500" />
                  <span>보내는 분 성함 / 상호</span>
                </label>
                {defaultStoreName && defaultStoreName !== senderName && (
                  <button
                    type="button"
                    onClick={handleUseStoreName}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-0.5"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>'{defaultStoreName}' 넣기</span>
                  </button>
                )}
              </div>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="예: 나주 배 판매장, 조안농원"
                required
                className="w-full px-3.5 py-2.5 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            {/* Sender Phone */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-neutral-800 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-neutral-500" />
                <span>보내는 분 전화번호</span>
              </label>
              <input
                type="text"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                onBlur={(e) => setSenderPhone(formatKoreanPhoneNumber(e.target.value))}
                placeholder="예: 010-1234-5678 또는 02-123-4567"
                required
                className="w-full px-3.5 py-2.5 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-neutral-100 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>전체 {totalCount}건에 일괄 적용하기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
