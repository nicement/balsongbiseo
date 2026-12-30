import React, { useState, useEffect } from 'react';
import {
  X,
  Camera,
  FileSpreadsheet,
  Edit3,
  Send,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSampleModal?: () => void;
}

const GUIDE_STEPS = [
  {
    step: 1,
    title: '1단계. 종이에 적힌 주문서 사진 찍기',
    subtitle: '장부, 포스트잇 손글씨 메모, 혹은 택배 송장 사진을 찍어주세요.',
    icon: Camera,
    color: 'emerald',
    content: (
      <div className="space-y-4">
        <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-2 text-emerald-950">
          <div className="font-bold text-sm sm:text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>사진 잘 찍는 3가지 꿀팁</span>
          </div>
          <ul className="text-xs sm:text-sm space-y-1.5 text-emerald-900 leading-relaxed pl-1">
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-emerald-800">1.</span>
              <span><strong>수평으로 정면에서 촬영:</strong> 비스듬히 찍지 마시고 위에서 수직으로 찍어주세요.</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-emerald-800">2.</span>
              <span><strong>밝은 조명:</strong> 그림자가 글자를 가리지 않도록 밝은 곳에서 찍어주시면 인식률이 99%에 달합니다.</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-emerald-800">3.</span>
              <span><strong>여러 장 동시 가능:</strong> 주문서가 10장이면 10장 모두 한 번에 올려서 분석할 수 있습니다.</span>
            </li>
          </ul>
        </div>

        <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs sm:text-sm text-neutral-600">
          💡 <strong>테스트해 보고 싶으신가요?</strong> 메인 화면의 [연습용 샘플] 버튼을 누르면 실제 사진 없이도 어떻게 작동하는지 바로 체험해보실 수 있습니다.
        </div>
      </div>
    ),
  },
  {
    step: 2,
    title: '2단계. 주소·전화번호 자동 판독',
    subtitle: '컴퓨터로 일일이 타자 칠 필요 없이 AI가 알아서 분류합니다.',
    icon: FileSpreadsheet,
    color: 'neutral',
    content: (
      <div className="space-y-4">
        <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
          사진을 올리고 <strong>[주소 추출 시작하기]</strong> 버튼을 누르면,
          손글씨 메모 속에서 다음 항목들을 똑똑하게 뽑아냅니다:
        </p>

        <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
          <div className="p-3 bg-neutral-100 rounded-xl border border-neutral-200">
            <div className="font-bold text-neutral-900 mb-1">보내는 분 정보</div>
            <div className="text-neutral-600">상호 / 성함 / 전화번호</div>
          </div>
          <div className="p-3 bg-neutral-100 rounded-xl border border-neutral-200">
            <div className="font-bold text-neutral-900 mb-1">받는 분 정보</div>
            <div className="text-neutral-600">성함 / 전화번호 / 주소 / 비고</div>
          </div>
        </div>

        <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs sm:text-sm text-neutral-600 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-neutral-700 shrink-0" />
          <span>등록하신 사진은 판독 즉시 자동 폐기되며 절대 외부로 유출되지 않습니다.</span>
        </div>
      </div>
    ),
  },
  {
    step: 3,
    title: '3단계. 큰 글씨로 오타 확인 및 수정',
    subtitle: '50대 이상 사장님도 스마트폰에서 시원하게 터치해 수정할 수 있습니다.',
    icon: Edit3,
    color: 'amber',
    content: (
      <div className="space-y-4">
        <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
          판독된 주소는 스마트폰 화면에 맞춰 <strong>한 건당 1장의 큰 카드</strong>로 시원하게 보여집니다.
        </p>

        <div className="space-y-2.5">
          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1">
            <div className="font-bold text-sm text-neutral-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-xs flex items-center justify-center font-bold">1</span>
              <span>글자 칸 터치로 즉시 오타 수정</span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 pl-7">
              손글씨가 흐려 잘못 읽힌 글자가 있다면, 성함이나 전화번호 칸을 손가락으로 톡 눌러 바로 키보드로 고치실 수 있습니다.
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1">
            <div className="font-bold text-sm text-neutral-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-xs flex items-center justify-center font-bold">2</span>
              <span>원클릭 번호 정리 &amp; 발송처 일괄복사</span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 pl-7">
              상단의 [전화번호 자동정리] 버튼을 누르면 010 하이픈(-)이 자동으로 맞춰지고, [보내는 분 일괄복사]로 내 판매장 이름을 전원에게 한 번에 적용합니다.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    step: 4,
    title: '4단계. 엑셀 다운로드 & 카톡/메일 전송',
    subtitle: 'CJ대한통운, 우체국, 한진, 롯데 등 모든 택배사 규격에 딱 맞춰 발송합니다.',
    icon: Send,
    color: 'emerald',
    content: (
      <div className="space-y-4">
        <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
          확인이 끝나면 내 작업 방식에 가장 편한 방법 3가지 중 하나를 선택하세요:
        </p>

        <div className="space-y-2 text-xs sm:text-sm">
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
            <strong className="text-emerald-950 font-bold block mb-0.5">방법 1. 엑셀 파일 바로 받기</strong>
            <span className="text-emerald-900">
              택배사 시스템에 그대로 올릴 수 있는 표준 2단계 헤더 엑셀 파일이 기기에 즉시 저장됩니다.
            </span>
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl">
            <strong className="text-amber-950 font-bold block mb-0.5">방법 2. 카톡 &amp; 문자용 주소 전체 복사</strong>
            <span className="text-amber-900">
              택배 기사님과의 카카오톡 대화방에 바로 붙여넣을 수 있는 깔끔한 텍스트로 한 번에 복사됩니다.
            </span>
          </div>

          <div className="p-3 bg-neutral-100 border border-neutral-200 rounded-xl">
            <strong className="text-neutral-900 font-bold block mb-0.5">방법 3. 네이버 메일 &middot; Gmail 전송</strong>
            <span className="text-neutral-700">
              계약 지점 담당자 메일 주소로 바로 발송할 수 있도록 첨부용 메일 창이 자동으로 열립니다.
            </span>
          </div>
        </div>
      </div>
    ),
  },
];

export const GuideModal: React.FC<GuideModalProps> = ({
  isOpen,
  onClose,
  onOpenSampleModal,
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  if (!isOpen) return null;

  const currentStep = GUIDE_STEPS[activeStepIndex];
  const StepIcon = currentStep.icon;

  const handleNext = () => {
    if (activeStepIndex < GUIDE_STEPS.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150 overscroll-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 overscroll-contain"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-sm">
              💡
            </div>
            <div>
              <h2 id="guide-modal-title" className="text-base sm:text-lg font-bold text-neutral-900">
                발송비서 사용 안내서
              </h2>
              <p className="text-xs text-neutral-500">
                사진 한 장으로 끝내는 택배 엑셀 변환 튜토리얼
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-xl transition-colors cursor-pointer"
            aria-label="안내서 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Tabs */}
        <div className="px-4 sm:px-6 pt-4 pb-2 border-b border-neutral-100 bg-white">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {GUIDE_STEPS.map((s, idx) => {
              const isActive = idx === activeStepIndex;
              const isPassed = idx < activeStepIndex;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`py-2 px-1 rounded-xl text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white font-bold shadow-xs'
                      : isPassed
                      ? 'bg-neutral-100 text-neutral-800 font-semibold'
                      : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100'
                  }`}
                >
                  <div className="text-xs">
                    {s.step}단계
                  </div>
                  <div className="text-[11px] truncate">
                    {idx === 0 ? '사진찍기' : idx === 1 ? '자동인식' : idx === 2 ? '오타수정' : '엑셀발송'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center shrink-0 border border-neutral-200">
              <StepIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-neutral-900 leading-snug">
                {currentStep.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
                {currentStep.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-2">
            {currentStep.content}
          </div>
        </div>

        {/* Modal Footer Controls (Responsive & Compact) */}
        <div className="p-3.5 sm:p-5 border-t border-neutral-100 bg-neutral-50/80 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeStepIndex === 0}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors shrink-0 whitespace-nowrap ${
              activeStepIndex === 0
                ? 'opacity-30 cursor-not-allowed text-neutral-400'
                : 'text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-100 cursor-pointer shadow-2xs'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>이전</span>
          </button>

          <div className="text-xs font-bold text-neutral-500 tabular-nums shrink-0">
            {activeStepIndex + 1} / {GUIDE_STEPS.length}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 transition-all shadow-xs cursor-pointer active:scale-[0.99] shrink-0 whitespace-nowrap"
          >
            {activeStepIndex === GUIDE_STEPS.length - 1 ? (
              <>
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                <span>시작하기</span>
              </>
            ) : (
              <>
                <span>다음</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
