import React from 'react';
import { Layers, X, FileText, Check } from 'lucide-react';
import { SAMPLE_PRESETS, SamplePreset } from '../utils/sampleImages';

interface SampleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: SamplePreset) => void;
  isLoading: boolean;
}

export const SampleModal: React.FC<SampleModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  isLoading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-neutral-800" />
            <h2 className="text-base font-bold text-neutral-900">
              테스트용 샘플 문서 선택
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-neutral-500 mb-2">
            실제 촬영한 사진이 없으신 경우, 시스템에서 자동 생성되는 아래 3종의 샘플 문서를 바로 불러와 OCR 파싱 및 엑셀 변환을 시험해볼 수 있습니다.
          </p>

          <div className="space-y-2.5">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className="w-full text-left p-4 rounded-lg border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50/70 transition-all flex items-start justify-between group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-neutral-500 group-hover:text-neutral-900" />
                    <span className="text-sm font-bold text-neutral-900">
                      {preset.title}
                    </span>
                    <span className="text-[10px] font-medium text-neutral-600 bg-neutral-100 px-1.5 py-0.5 rounded">
                      {preset.badge}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">
                    {preset.description}
                  </p>
                </div>

                <span className="text-xs font-semibold text-neutral-900 opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0 self-center">
                  불러오기 &rarr;
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 rounded-md transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
