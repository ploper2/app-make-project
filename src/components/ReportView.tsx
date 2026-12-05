import { Award, CheckCircle2, Lock, Settings2, ArrowUpRight } from 'lucide-react';
import {
  BADGE_ITEMS,
  CHANNELS,
  GOALS,
  type ChannelId,
  type SavedCopyArchive,
  type UserPreferences,
} from '../data/copyfitData';

interface ReportViewProps {
  prefs: UserPreferences;
  archive: SavedCopyArchive[];
  postedListingCount: number;
  onReopenOnboarding: () => void;
  onLoadArchiveToEditor: (content: string, channel: ChannelId) => void;
}

export function ReportView({
  prefs,
  archive,
  postedListingCount,
  onReopenOnboarding,
  onLoadArchiveToEditor,
}: ReportViewProps) {
  const channelLabel = CHANNELS.find((c) => c.id === prefs.channel)?.label ?? '캠퍼스 마켓';
  const goalLabel = GOALS.find((g) => g.id === prefs.goal)?.label ?? '클릭률(CTR) 상승';

  const totalCopies = archive.length + postedListingCount;
  const avgReadability = archive.length
    ? Math.round(archive.reduce((acc, item) => acc + item.score, 0) / archive.length)
    : 88;
  const expectedConversion = `+${Math.min(64, 24 + Math.round((avgReadability - 70) * 1.1))}%`;

  const hookBars = [
    { label: '첫 3초 주목도', value: Math.min(98, avgReadability + 4) },
    { label: '수치·조건 구체성', value: Math.min(96, avgReadability - 2) },
    { label: '행동 유도(CTA)', value: Math.min(95, avgReadability - 5) },
    { label: '모바일 가독성', value: avgReadability },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-indigo-600">성장 리포트</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            내 카피 퍼포먼스와 베스트 아카이브
          </h1>
        </div>
        <button
          type="button"
          onClick={onReopenOnboarding}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Settings2 className="w-4 h-4" />
          <span>온보딩 맞춤 설정</span>
        </button>
      </div>

      {/* 1. 프로필 요약 + 3대 KPI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white font-bold text-lg flex items-center justify-center shrink-0">
              CF
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">주력 채널 · 목표</div>
              <h2 className="text-base font-bold text-slate-900 truncate mt-0.5">
                카피핏 크리에이터
              </h2>
              <p className="text-xs font-medium text-indigo-600 truncate mt-0.5">
                {channelLabel} · {goalLabel}
              </p>
            </div>
          </div>
        </section>

        {/* 작성 카피 · 평균 가독성 · 예상 전환 KPI */}
        <section className="lg:col-span-7 grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">작성 카피</span>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-2">
              {totalCopies}
              <span className="text-sm font-medium text-slate-400 ml-0.5">건</span>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">평균 가독성</span>
            <div className="text-2xl sm:text-3xl font-bold text-indigo-600 tabular-nums mt-2">
              {avgReadability}
              <span className="text-sm font-medium text-slate-400 ml-0.5">점</span>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
            <span className="text-xs text-slate-500">예상 전환</span>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-600 tabular-nums mt-2">
              {expectedConversion}
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 훅 점수 바 + 배지 */}
        <div className="lg:col-span-5 space-y-6">
          {/* 훅 점수 바 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <h2 className="text-base font-bold text-slate-900 mb-4">훅 역량 지표</h2>
            <div className="space-y-4">
              {hookBars.map((bar) => (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{bar.label}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {bar.value}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 배지 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-base font-bold text-slate-900">획득 배지</h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {BADGE_ITEMS.filter((b) => b.unlocked).length} / {BADGE_ITEMS.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {BADGE_ITEMS.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3.5 ${
                    badge.unlocked
                      ? 'border-indigo-200 bg-indigo-50/40'
                      : 'border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    {badge.unlocked ? (
                      <Award className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    <span
                      className={`text-[11px] font-semibold ${
                        badge.unlocked ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {badge.unlocked ? '달성' : '진행 중'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">{badge.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{badge.desc}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: 베스트 아카이브 */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">베스트 아카이브</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                에디터에서 저장한 고성과 카피 모음입니다
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {archive.length}건
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {archive.map((item) => (
              <div key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate font-medium text-slate-700">{item.channelLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{item.savedAt}</span>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 tabular-nums shrink-0">
                    {item.score}점
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {item.content}
                </p>
                <button
                  type="button"
                  onClick={() => onLoadArchiveToEditor(item.content, prefs.channel)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 min-h-[32px]"
                >
                  <span>에디터에서 다시 다듬기</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
