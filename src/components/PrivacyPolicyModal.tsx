import React from 'react';
import { Shield, X, Lock, CheckCircle2, User, Mail, AlertCircle, FileText } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-2xl w-full max-h-[92vh] sm:max-h-[88vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-policy-title"
      >
        {/* Modal Header (Mobile-Friendly) */}
        <div className="p-4 sm:p-5 border-b border-neutral-100 flex items-center justify-between shrink-0 bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 id="privacy-policy-title" className="text-sm sm:text-base font-bold text-neutral-900 leading-tight">
                개인정보 처리방침
              </h2>
              <p className="text-[11px] sm:text-xs text-neutral-500 mt-0.5">
                개인정보 보호법 및 생성형 AI 가이드라인 준수
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-xl transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Mobile-Readable Scrollable Text */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-neutral-700 leading-relaxed divide-y divide-neutral-100">
          {/* Summary Box */}
          <div className="p-3.5 sm:p-4 bg-emerald-50/80 border border-emerald-200/90 rounded-xl text-emerald-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0" />
              <span>3대 원칙: 운영 서버 무저장 &middot; 내 기기에만 보관 &middot; 언제든 직접 삭제</span>
            </div>
            <p className="text-xs sm:text-sm leading-normal text-emerald-900">
              본 서비스는 별도의 회원가입 없이 이용할 수 있으며, 운영자는 서버나 데이터베이스를 두지 않아 업로드된 사진과 고객 정보(성명, 전화번호, 주소)를 <strong>수집·저장하지 않습니다.</strong> 사진은 문자 인식을 위해 <strong>이용자 본인의 API 키로 Google Gemini API에 직접 전송</strong>되며, 추출된 주소 목록은 <strong>이용자의 브라우저에만 보관</strong>됩니다.
            </p>
          </div>

          {/* 제1조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제1조 (개인정보의 처리 목적)
            </h3>
            <p>
              발송비서(Balsong-Biseo) 서비스(이하 &apos;서비스&apos;)는 「개인정보 보호법」 제15조에 의거하여 다음 각 호의 목적을 위해서만 최소한의 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음 목적 이외의 용도로는 이용되지 않습니다.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-neutral-600">
              <li>이용자가 업로드한 택배 송장, 수기 메모, 인쇄 주소록 이미지의 문자 인식(OCR) 및 텍스트 데이터 추출</li>
              <li>보내는 사람(송하인) 및 받는 사람(수하인) 정보의 2단계 헤더 엑셀(.xlsx) 파일 생성</li>
              <li>생성된 엑셀 파일에 대한 암호화 보안 잠금 설정 지원</li>
              <li>이용자가 지정한 계약 택배지점으로의 이메일 발송 안내 템플릿 구성</li>
            </ul>
          </div>

          {/* 제2조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제2조 (처리하는 개인정보의 항목)
            </h3>
            <p>서비스는 택배 배송 목록 작성 업무를 수행하기 위해 다음과 같은 항목을 처리합니다:</p>
            <div className="p-3 bg-neutral-50 rounded-xl space-y-1.5 border border-neutral-200/80">
              <div>
                <strong className="text-neutral-900 font-semibold">• 수집 및 처리 항목:</strong>
                <span className="text-neutral-600"> 송하인(발송처) 성명/상호 및 전화번호, 수하인(받는 사람) 성명, 연락처(휴대전화/유선), 배송지 주소, 배송 요청 비고, 업로드된 사진 이미지 원본</span>
              </div>
              <div>
                <strong className="text-neutral-900 font-semibold">• 수집 방법:</strong>
                <span className="text-neutral-600"> 이용자가 웹 인터페이스를 통해 직접 사진을 등록하거나 표에 입력하는 방식</span>
              </div>
              <div>
                <strong className="text-neutral-900 font-semibold">• 방문·이용 통계:</strong>
                <span className="text-neutral-600"> 서비스 개선을 위해 Google 애널리틱스로 방문 기록(접속 기기·브라우저 정보, 이용한 단계와 처리 건수, 쿠키)을 수집하며, 이 정보는 Google(국외 서버)로 전송됩니다. 고객 성명·전화번호·주소, 사진, API 키는 통계에 포함되지 않습니다. 브라우저의 쿠키 차단이나 광고·추적 차단 기능으로 거부할 수 있습니다.</span>
              </div>
            </div>
          </div>

          {/* 제3조 - AI 처리 및 Google 전송 안내 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-neutral-900 shrink-0" />
              제3조 (인공지능(AI) 비전 분석 및 Google 전송 안내)
            </h3>
            <p>
              서비스는 사진 속 글자를 읽기 위해 Google의 Gemini API를 이용합니다. 전송된 사진이 Google에서 어떻게 처리되는지는 <strong>이용자가 등록한 API 키의 종류</strong>에 따라 다음과 같이 달라집니다:
            </p>
            <div className="p-3.5 bg-blue-50/70 border border-blue-200/70 rounded-xl space-y-2 text-blue-950">
              <div className="font-semibold text-xs sm:text-sm flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-700" />
                <span>Google Gemini API 데이터 처리 안내</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-blue-900 leading-normal">
                <li><strong>직접 전송:</strong> 사진은 이용자의 브라우저에서 이용자 본인의 Gemini API 키로 Google(국외 서버)에 직접 전송됩니다. 서비스 운영자의 서버를 거치지 않습니다.</li>
                <li><strong>무료 키 이용 시:</strong> Google 약관에 따라 전송된 사진과 분석 결과가 <strong>Google의 제품·서비스 개선(머신러닝 포함)에 활용될 수 있으며, 사람이 검토할 수 있습니다.</strong> Google은 무료 서비스에 민감하거나 개인적인 정보를 제출하지 말 것을 안내하고 있습니다.</li>
                <li><strong>유료 키 이용 시:</strong> 결제가 설정된 키로 보낸 사진과 결과는 Google이 제품 개선에 활용하지 않으며, 악용 방지 목적으로 제한된 기간 동안만 기록됩니다.</li>
                <li><strong>권장 사항:</strong> 고객의 성명·전화번호·주소가 담긴 사진은 유료 키 사용을 권장합니다. 자세한 내용은 <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Google Gemini API 추가 서비스 약관</a>을 확인하세요.</li>
              </ul>
            </div>
          </div>

          {/* 제4조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제4조 (개인정보의 처리 및 보유 기간)
            </h3>
            <p>
              「개인정보 보호법」 제21조에 따라 서비스 운영자는 <strong>개인정보를 보관하지 않습니다.</strong> 추출된 정보는 이용자의 기기에만 보관됩니다.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-neutral-600">
              <li><strong>내 기기 보관:</strong> 추출된 주소 목록과 근거 사진은 새로고침이나 앱 전환으로 작업이 사라지지 않도록 이용자 브라우저의 저장소에 보관됩니다.</li>
              <li><strong>파기 시점:</strong> 2단계의 [비우기] 버튼으로 목록을 지우면 즉시 삭제됩니다. 마지막 저장 후 7일이 지난 작업은 다시 불러오지 않고 삭제합니다. 공용 기기에서는 작업 후 반드시 [비우기]를 눌러 주세요.</li>
              <li><strong>API 키:</strong> 등록한 Gemini API 키는 이용자 브라우저에만 저장되며, API 키 설정 창의 [삭제]로 지울 수 있습니다.</li>
              <li><strong>서버 DB 부재:</strong> 서비스 운영자는 백엔드 데이터베이스에 이용자의 고객 명단을 일절 수집·저장하지 않습니다.</li>
            </ul>
          </div>

          {/* 제5조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제5조 (개인정보의 안전성 확보 조치)
            </h3>
            <p>
              「개인정보 보호법」 제29조에 따라 고객 정보의 분실, 도난, 유출, 위조·변조를 방지하기 위하여 다음과 같은 기술적·관리적 보호 조치를 강구하고 있습니다:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-neutral-600">
              <li><strong>엑셀 시트 암호화 보호:</strong> 다운로드되는 엑셀 파일에 비밀번호 잠금을 적용하여 배송 기사나 담당자 외 제3자의 무단 열람 및 수정을 방지할 수 있습니다.</li>
              <li><strong>전송 구간 암호화:</strong> HTTPS(SSL/TLS) 보안 통신 프로토콜을 적용하여 데이터 전송 구간의 도청 및 변조를 방지합니다.</li>
              <li><strong>기기 내 처리 원칙:</strong> 주소 목록 편집과 엑셀 생성·암호화는 이용자 본인의 단말기 안에서만 수행됩니다. 외부로 전송되는 것은 문자 인식을 위한 사진뿐입니다.</li>
            </ul>
          </div>

          {/* 제6조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제6조 (정보주체의 권리·의무 및 행사방법)
            </h3>
            <p>
              이용자는 언제든지 본 서비스 2단계 화면의 [비우기]를 수행하거나 브라우저의 사이트 데이터를 삭제함으로써 기기에 보관된 모든 개인정보를 즉시 파기할 수 있습니다.
            </p>
          </div>

          {/* 제7조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-neutral-900 shrink-0" />
              제7조 (개인정보 보호책임자 및 고충처리 연락처)
            </h3>
            <p>
              서비스는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다:
            </p>
            <div className="p-3 bg-neutral-50 rounded-xl space-y-1 text-neutral-700 border border-neutral-200/80">
              <div>
                <span className="text-neutral-500">• 직책 및 성명:</span> 개인정보 관리책임자 (nicement)
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-neutral-500">• 문의 이메일:</span>{' '}
                <a
                  href="mailto:nicement@gmail.com"
                  className="font-mono text-neutral-900 underline font-semibold hover:text-blue-600"
                >
                  nicement@gmail.com
                </a>
              </div>
              <p className="text-[11px] text-neutral-500 pt-1">
                ※ 서비스 이용 중 발생한 개인정보 보호 관련 문의는 위 이메일로 연락 주시면 신속하게 답변해 드립니다.
              </p>
            </div>
          </div>

          {/* 제8조 */}
          <div className="pt-4 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-neutral-900 rounded-xs" />
              제8조 (권익침해 구제방법)
            </h3>
            <p className="text-neutral-600">
              기타 개인정보침해에 대한 신고나 상담이 필요하신 경우에는 아래 정부 공식 기관에 문의하실 수 있습니다:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-600 pt-1">
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80">
                <span className="font-semibold text-neutral-900 block">• 개인정보분쟁조정위원회</span>
                <a href="tel:1833-6972" className="text-neutral-600 hover:text-neutral-900">
                  (국번없이) 1833-6972
                </a>
              </div>
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80">
                <span className="font-semibold text-neutral-900 block">• 개인정보침해신고센터</span>
                <a href="tel:118" className="text-neutral-600 hover:text-neutral-900">
                  (국번없이) 118
                </a>
              </div>
            </div>
          </div>

          {/* 부칙 */}
          <div className="pt-4 text-xs text-neutral-500">
            <p>공고일자: 2026년 10월 8일</p>
            <p>시행일자: 2026년 10월 8일</p>
          </div>
        </div>

        {/* Modal Footer (Responsive & Mobile Touch-Friendly) */}
        <div className="p-3.5 sm:p-4 bg-neutral-50/80 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-neutral-500 flex items-center gap-1.5 text-center sm:text-left">
            <User className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span>관리자: <strong>nicement</strong> (nicement@gmail.com)</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-all shadow-xs cursor-pointer active:scale-[0.99] text-center"
          >
            확인 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
