import { useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import {
  CHANNELS,
  GOALS,
  ONBOARDING_HOOK_SAMPLES,
  generateLiveHookPreview,
  type ChannelId,
  type GoalId,
  type UserPreferences,
} from '../data/copyfitData';

interface OnboardingViewProps {
  initialPrefs: UserPreferences;
  onComplete: (prefs: UserPreferences) => void;
  onSkip: () => void;
}

export function OnboardingView({ initialPrefs, onComplete, onSkip }: OnboardingViewProps) {
  const [selectedChannel, setSelectedChannel] = useState<ChannelId>(initialPrefs.channel);
  const [selectedGoal, setSelectedGoal] = useState<GoalId>(initialPrefs.goal);
  const [sampleText, setSampleText] = useState<string>(ONBOARDING_HOOK_SAMPLES[0].draft);

  const liveHookResult = generateLiveHookPreview(sampleText, selectedChannel, selectedGoal);

  const handleSaveAndStart = () => {
    onComplete({
      channel: selectedChannel,
      goal: selectedGoal,
      onboardingCompleted: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 pb-28 lg:pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
        {/* Step 2/2 Progress Top Row */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm font-semibold text-indigo-600 tabular-nums whitespace-nowrap">
              Step 2 / 2
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-sm font-medium text-slate-600 truncate">
              맞춤 코칭 환경 설정
            </span>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[44px] px-3 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            둘러보기
          </button>
        </div>

        {/* 2-Step Visual Progress Bar */}
        <div className="grid grid-cols-2 gap-2 mb-7" aria-label="온보딩 진행률 2단계 중 2단계">
          <div className="h-1.5 rounded-full bg-indigo-600" />
          <div className="h-1.5 rounded-full bg-indigo-600" />
        </div>

        {/* Hero Heading */}
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            자주 쓰는 채널과 목표를 고르면
            <br className="hidden sm:inline" /> 3초 훅 기준이 즉시 맞춰집니다
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            설정한 채널의 독자 호흡과 전환 패턴에 맞춰 AI 교정 기준과 마켓 추천 훅을 바로 최적화합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Channel + Goal Selection */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. 주력 채널 선택 */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-baseline justify-between mb-3.5">
                <h2 className="text-base font-semibold text-slate-900">1. 주력 채널 선택</h2>
                <span className="text-xs text-slate-500">1개 선택</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CHANNELS.map((ch) => {
                  const active = selectedChannel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChannel(ch.id)}
                      className={`min-h-[52px] text-left rounded-xl px-4 py-3 border transition-all flex items-center justify-between gap-3 ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{ch.label}</div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">{ch.shortDesc}</div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          active ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. 목표 성과 선택 */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-baseline justify-between mb-3.5">
                <h2 className="text-base font-semibold text-slate-900">2. 목표 성과 선택</h2>
                <span className="text-xs text-slate-500">핵심 지표 기준</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GOALS.map((goal) => {
                  const active = selectedGoal === goal.id;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setSelectedGoal(goal.id)}
                      className={`min-h-[56px] text-left rounded-xl px-4 py-3 border transition-all flex items-start justify-between gap-3 ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{goal.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {goal.metricHint}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 mt-0.5 rounded-full flex items-center justify-center shrink-0 ${
                          active ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: 3초 훅 실시간 체험 */}
          <div className="lg:col-span-5">
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                  <h2 className="text-base font-semibold text-slate-900">3초 훅 실시간 체험</h2>
                </div>
                <span className="text-xs font-medium text-indigo-600">실시간 변환</span>
              </div>

              {/* Quick sample switchers */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {ONBOARDING_HOOK_SAMPLES.map((sample) => {
                  const isCurrent = sampleText === sample.draft;
                  return (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => setSampleText(sample.draft)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        isCurrent
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {sample.label}
                    </button>
                  );
                })}
              </div>

              <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="onboarding-hook-input">
                평범한 초안을 입력하거나 눌러서 바꿔보세요
              </label>
              <textarea
                id="onboarding-hook-input"
                rows={3}
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                placeholder="예: 아이패드 에어 판매합니다. 상태 좋아요."
                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-none"
              />

              {/* Live 3-second hook result */}
              <div className="mt-4 rounded-xl bg-slate-900 text-white p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-300 mb-1.5">
                  <span>3초 시선 고정 훅 제안</span>
                  <span className="font-mono tabular-nums text-emerald-400 font-medium">
                    전환 기대 +58%
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-white">{liveHookResult}</p>
              </div>

              <div className="hidden lg:block mt-5">
                <button
                  type="button"
                  onClick={handleSaveAndStart}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <span>설정 저장하고 시작하기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pt-3 pb-4 pb-safe bg-gradient-to-t from-[#F8F9FB] via-[#F8F9FB] to-transparent">
        <button
          type="button"
          onClick={handleSaveAndStart}
          className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
        >
          <span>설정 저장하고 시작하기</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
