import React, { useRef, useState, useEffect } from 'react';
import {
  UploadCloud,
  FileImage,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Camera,
  Layers,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { ProcessingFile } from '../types';
import { SAMPLE_PRESETS, SamplePreset } from '../utils/sampleImages';

interface ImageUploadSectionProps {
  files: ProcessingFile[];
  onAddFiles: (newFiles: File[]) => void;
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  onProcessFiles: () => void;
  isProcessing: boolean;
  onLoadPreset: (preset: SamplePreset) => void;
  totalExtractedCount: number;
  onGoToTable: () => void;
  onOpenGuide?: () => void;
}

export const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  files,
  onAddFiles,
  onRemoveFile,
  onClearAll,
  onProcessFiles,
  isProcessing,
  onLoadPreset,
  totalExtractedCount,
  onGoToTable,
  onOpenGuide,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const queueSectionRef = useRef<HTMLDivElement>(null);
  const prevFilesLengthRef = useRef(files.length);
  const [isDragOver, setIsDragOver] = useState(false);

  // Automatically scroll and focus to the selected photos list when pictures are taken or uploaded
  useEffect(() => {
    if (files.length > 0 && files.length > prevFilesLengthRef.current) {
      const timer = setTimeout(() => {
        if (queueSectionRef.current) {
          queueSectionRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
          queueSectionRef.current.focus({ preventScroll: true });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
    prevFilesLengthRef.current = files.length;
  }, [files.length]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith('image/')
      );
      if (validFiles.length > 0) {
        onAddFiles(validFiles);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const pendingCount = files.filter((f) => f.status === 'pending').length;
  const completedCount = files.filter((f) => f.status === 'completed').length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleFileInputChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Main Friendly Welcome & Action Card */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="space-y-2.5 pb-6 border-b border-neutral-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm font-semibold text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
              <span>손글씨 메모, 엑셀 사진 자동 인식</span>
            </div>

            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 text-xs font-bold text-neutral-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200/90 transition-colors cursor-pointer self-center sm:self-auto shadow-2xs"
              >
                <span>💡 30초 사용법 보기</span>
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight leading-snug text-center sm:text-left">
            종이에 기재된 내용을 사진으로 찍어보세요.
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed font-normal text-center sm:text-left">
            어려운 컴퓨터 자판 입력 없이, 사진만 올리시면 <strong className="text-neutral-900 font-bold">보내는 분 이름, 전화번호 및 받는 분 이름, 전화번호, 주소</strong>를 알아서 찾아 엑셀로 정리해 드립니다.
          </p>
        </div>

        {/* 2 Big Primary Touch Targets for 50+ / Mobile */}
        <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Button 1: Camera (Take photo now) */}
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center justify-center gap-3.5 px-6 py-5 rounded-xl text-lg sm:text-xl font-bold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] transition-all shadow-xs cursor-pointer border border-emerald-800"
          >
            <Camera className="w-7 h-7 shrink-0" />
            <span>카메라로 사진 찍기</span>
          </button>

          {/* Button 2: Album (Select from gallery) */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-3.5 px-6 py-5 rounded-xl text-lg sm:text-xl font-bold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-[0.99] transition-all shadow-xs cursor-pointer border border-neutral-950"
          >
            <FileImage className="w-7 h-7 shrink-0" />
            <span>사진 앨범에서 선택하기</span>
          </button>
        </div>

        {/* Desktop Drag & Drop Sub-note */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mt-4 hidden sm:block p-3.5 border border-dashed rounded-xl text-center text-xs sm:text-sm text-neutral-500 transition-colors ${
            isDragOver ? 'bg-neutral-100 border-neutral-900' : 'bg-neutral-50/60 border-neutral-200'
          }`}
        >
          컴퓨터에서는 사진 파일을 마우스로 끌어다 놓으셔도 바로 등록됩니다. (여러 장 동시 가능)
        </div>

        {/* Daily Capacity & Safe Retention Notice */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-neutral-600 bg-neutral-50/80 p-3.5 rounded-xl border border-neutral-200/80">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-800 shrink-0">사진 처리:</span>
            <span>사진은 분석을 위해 내 API 키로 Google Gemini에만 전송되며, 운영 서버에는 저장되지 않습니다.</span>
          </div>
          <div className="font-medium text-neutral-700 shrink-0">
            처리 한도: <strong className="text-neutral-900 font-bold">내 Gemini 키 한도</strong>
          </div>
        </div>

        {/* Test Preset Helpers */}
        <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-neutral-500">
            📸 준비된 사진이 없으신가요? 연습용 샘플로 먼저 눌러보세요:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset)}
                className="px-3 py-2.5 sm:py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-900 transition-colors border border-neutral-200/80 flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-neutral-500" />
                <span>{preset.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Uploaded Files Queue (Shown when 1 or more files exist) */}
      {files.length > 0 && (
        <div
          ref={queueSectionRef}
          tabIndex={-1}
          className="bg-white border-2 border-neutral-300 rounded-2xl overflow-hidden shadow-sm scroll-mt-20 focus:outline-hidden focus:ring-2 focus:ring-neutral-900 transition-all"
        >
          {/* Queue Header */}
          <div className="p-4 sm:p-6 border-b border-neutral-200 bg-neutral-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Layers className="w-6 h-6 text-neutral-800" />
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-neutral-900">
                  선택된 사진 목록 ({files.length}장)
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600">
                  {completedCount > 0 ? `${completedCount}장 분석 완료됨` : '아래 [분석 시작하기] 버튼을 눌러주세요'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-stretch sm:self-auto">
              <button
                type="button"
                onClick={onClearAll}
                disabled={isProcessing}
                className="px-3.5 py-2 text-sm text-neutral-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium border border-neutral-200 bg-white"
              >
                전체 삭제
              </button>

              <button
                type="button"
                onClick={onProcessFiles}
                disabled={isProcessing || pendingCount === 0}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base sm:text-lg font-bold text-white rounded-xl transition-all shadow-xs ${
                  isProcessing || pendingCount === 0
                    ? 'bg-neutral-300 cursor-not-allowed text-neutral-500'
                    : 'bg-neutral-900 hover:bg-neutral-800 active:scale-[0.99]'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>글자 분석 중...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-5 h-5 text-white" />
                    <span>시작하기({pendingCount}장)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Files List with Large Thumbnails */}
          <div className="divide-y divide-neutral-100 max-h-[420px] overflow-y-auto">
            {files.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-neutral-50/60 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-neutral-200 shrink-0 bg-neutral-100 shadow-2xs"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="text-base font-bold text-neutral-900 truncate">
                      {item.file.name}
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-500">
                      {(item.file.size / 1024).toFixed(0)} KB
                    </p>

                    {item.status === 'processing' && (
                      <div className="flex items-center gap-2 pt-1">
                        <div className="w-36 h-2 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-neutral-900 transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-neutral-700">
                          {item.progress}%
                        </span>
                      </div>
                    )}

                    {item.errorMessage && (
                      <p className="text-xs sm:text-sm text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{item.errorMessage}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {item.status === 'completed' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{item.extractedCount}건 추출됨</span>
                    </span>
                  )}

                  {item.status === 'pending' && (
                    <span className="text-xs sm:text-sm text-neutral-600 bg-neutral-100 px-3 py-1.5 rounded-lg font-medium">
                      대기 중
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveFile(item.id)}
                    disabled={isProcessing}
                    className="p-2 text-neutral-400 hover:text-red-600 hover:bg-neutral-100 rounded-lg transition-colors"
                    title="이 사진 삭제"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Big Green Success Callout to Proceed to Step 2
              (only once this queue is fully analyzed: earlier/restored results must not claim success for photos still waiting) */}
          {totalExtractedCount > 0 && completedCount > 0 && pendingCount === 0 && !isProcessing && (
            <div className="p-5 sm:p-6 bg-emerald-50 border-t-2 border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-emerald-950 text-center sm:text-left">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-emerald-950">
                    분석 성공! 총 {totalExtractedCount}명의 배송 주소가 정리되었습니다.
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-800">
                    2단계에서 주소와 전화번호를 눈으로 확인하시고 필요한 경우 손쉽게 수정하세요.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToTable}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 text-base sm:text-lg font-extrabold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-98 rounded-xl transition-all shadow-md shrink-0 cursor-pointer"
              >
                <span>2단계: 주소 확인하러 가기</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
