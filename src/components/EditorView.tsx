import { useMemo, useState } from 'react';
import { BookmarkCheck, Check, RotateCcw, Send, Sparkles } from 'lucide-react';
import {
  CHANNELS,
  analyzeCopy,
  type ChannelId,
  type SavedCopyArchive,
} from '../data/copyfitData';

interface EditorViewProps {
  draft: string;
  channel: ChannelId;
  onDraftChange: (next: string) => void;
  onChannelChange: (next: ChannelId) => void;
  onSaveToArchive: (item: Omit<SavedCopyArchive, 'id' | 'savedAt'>) => void;
  onSendToMarketPost: (polishedTitle: string) => void;
}

export function EditorView({
  draft,
  channel,
  onDraftChange,
  onChannelChange,
  onSaveToArchive,
  onSendToMarketPost,
}: EditorViewProps) {
  const [appliedHookId, setAppliedHookId] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const analysis = useMemo(() => analyzeCopy(draft, channel), [draft, channel]);

  const handleApplyHook = (hookId: string, hookText: string) => {
    const lines = draft.split('\n').filter((l) => l.trim().length > 0);
    const bodyWithoutFirstLine = lines.length > 1 ? `\n${lines.slice(1).join('\n')}` : '';
    onDraftChange(`${hookText}${bodyWithoutFirstLine}`);
    setAppliedHookId(hookId);
    setTimeout(() => setAppliedHookId(null), 1600);
  };

  const handleSaveArchive = () => {
    if (!draft.trim()) return;
    const channelLabel = CHANNELS.find((c) => c.id === channel)?.label ?? '캠퍼스 마켓';
    const firstLine = draft.split('\n')[0]?.trim().slice(0, 32) || '저장한 카피';
    onSaveToArchive({
      title: firstLine,
      channelLabel,
      score: analysis.totalScore,
      content: draft.trim(),
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const getStatusClass = (status: '좋음' | '보통' | '개선 필요') => {
    if (status === '좋음') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (status === '보통') return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-rose-700 bg-rose-50 border-rose-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-indigo-600">AI 라이팅 코치 · 상세 교정</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            첫 3초에 읽히는 구조로 즉시 교정하세요
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveArchive}
            disabled={!draft.trim()}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {savedFeedback ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>리포트에 저장됨</span>
              </>
            ) : (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>아카이브 저장</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onSendToMarketPost(draft.split('\n')[0]?.slice(0, 60) || draft)}
            disabled={!draft.trim()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>이 제목으로 물품 등록</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Draft Input & Hook Suggestions */}
        <div className="lg:col-span-7 space-y-5">
          {/* Channel Selector */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-600">코칭 채널 기준</span>
              <button
                type="button"
                onClick={() => onDraftChange('')}
                className="text-xs text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 min-h-[32px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>초안 비우기</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onChannelChange(ch.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    channel === ch.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="mt-3.5">
              <textarea
                rows={5}
                value={draft}
                onChange={(e) => onDraftChange(e.target.value)}
                placeholder="여기에 홍보 문구, 중고 거래 제목, 카드뉴스 첫 줄 초안을 입력하세요..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            {/* 초안 글자 수 · 감점 지표 */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-3 text-slate-600 tabular-nums">
                <span>
                  공백 포함 <strong className="text-slate-900">{analysis.charCountWithSpaces}자</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  공백 제외 <strong className="text-slate-900">{analysis.charCountWithoutSpaces}자</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  감점 항목 <strong className="text-rose-600">{analysis.deductions.length}건</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 tabular-nums">
                <span className="text-slate-500">종합 점수</span>
                <span className="text-base font-bold text-indigo-600">{analysis.totalScore}점</span>
              </div>
            </div>
          </div>

          {/* 훅 추천안 + '적용' 버튼 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                <h2 className="text-base font-bold text-slate-900">AI 3초 훅 추천안</h2>
              </div>
              <span className="text-xs text-slate-500">누르면 첫 줄에 바로 적용됩니다</span>
            </div>

            <div className="space-y-3">
              {analysis.hookSuggestions.map((hook) => {
                const isApplied = appliedHookId === hook.id;
                return (
                  <div
                    key={hook.id}
                    className="rounded-xl border border-slate-200/80 bg-[#F8F9FB] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs mb-1">
                        <span className="font-semibold text-indigo-600">{hook.type}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-medium text-emerald-700 tabular-nums">
                          {hook.expectedLift}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 leading-relaxed">
                        {hook.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyHook(hook.id, hook.text)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 hover:bg-indigo-600 text-white'
                      }`}
                    >
                      {isApplied ? '적용 완료' : '적용'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: 4대 상세 진단 카드 & 감점 지표 목록 */}
        <div className="lg:col-span-5 space-y-5">
          {/* 문장 길이 · 두괄식 · 시선 흐름 · 클릭/저장 강도 카드 */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {analysis.diagnostics.map((diag) => (
              <div
                key={diag.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{diag.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${getStatusClass(
                      diag.status
                    )}`}
                  >
                    {diag.status}
                  </span>
                </div>
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="text-2xl font-bold text-slate-900">{diag.score}</span>
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{diag.advice}</p>
              </div>
            ))}
          </section>

          {/* 감점 요인 상세 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-slate-900">감점 지표 분석</h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {analysis.deductions.length === 0 ? '감점 없음' : `${analysis.deductions.length}개 항목`}
              </span>
            </div>

            {analysis.deductions.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 font-medium">
                감점 항목 없이 구조와 훅이 매우 탄탄합니다. 바로 발행하거나 등록해도 좋습니다.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {analysis.deductions.map((item) => (
                  <li key={item.label} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                      <span className="text-xs font-mono font-semibold text-rose-600 tabular-nums">
                        {item.penalty}점
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
