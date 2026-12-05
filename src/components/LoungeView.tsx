import { useState, type FormEvent } from 'react';
import { Briefcase, Check, MessageSquare, Send, ThumbsUp, X } from 'lucide-react';
import {
  COLLAB_REQUESTS,
  INITIAL_COPY_BATTLES,
  type CollabRequestItem,
  type CopyBattleItem,
} from '../data/copyfitData';

export function LoungeView() {
  const [activeSection, setActiveSection] = useState<'battle' | 'collab'>('battle');
  const [battles, setBattles] = useState<CopyBattleItem[]>(INITIAL_COPY_BATTLES);
  const [votedMap, setVotedMap] = useState<Record<string, 'A' | 'B'>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [selectedCollab, setSelectedCollab] = useState<CollabRequestItem | null>(null);
  const [proposalText, setProposalText] = useState('');
  const [appliedCollabs, setAppliedCollabs] = useState<Record<string, boolean>>({});

  const handleVote = (battleId: string, choice: 'A' | 'B') => {
    const prevChoice = votedMap[battleId];
    if (prevChoice === choice) return;

    setBattles((prev) =>
      prev.map((b) => {
        if (b.id !== battleId) return b;
        const aDelta = choice === 'A' ? 1 : prevChoice === 'A' ? -1 : 0;
        const bDelta = choice === 'B' ? 1 : prevChoice === 'B' ? -1 : 0;
        return {
          ...b,
          optionA: { ...b.optionA, votes: b.optionA.votes + aDelta },
          optionB: { ...b.optionB, votes: b.optionB.votes + bDelta },
        };
      })
    );
    setVotedMap((prev) => ({ ...prev, [battleId]: choice }));
  };

  const handleAddComment = (e: FormEvent, battleId: string) => {
    e.preventDefault();
    const text = (commentInputs[battleId] ?? '').trim();
    if (!text) return;

    setBattles((prev) =>
      prev.map((b) =>
        b.id === battleId
          ? {
              ...b,
              comments: [
                {
                  id: `comment-${Date.now()}`,
                  author: '나 (카피핏 멤버)',
                  text,
                  timeLabel: '방금 전',
                },
                ...b.comments,
              ],
            }
          : b
      )
    );
    setCommentInputs((prev) => ({ ...prev, [battleId]: '' }));
  };

  const handleSubmitCollab = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCollab || !proposalText.trim()) return;
    setAppliedCollabs((prev) => ({ ...prev, [selectedCollab.id]: true }));
    setProposalText('');
    setSelectedCollab(null);
  };

  return (
    <div className="space-y-6">
      {/* Header + Section Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-indigo-600">피드백 라운지</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            카피 배틀 투표와 캠퍼스 협업 의뢰
          </h1>
        </div>

        {/* Segmented control for mobile; on desktop both can be explored via tabs */}
        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveSection('battle')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeSection === 'battle'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            카피 배틀 ({battles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('collab')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeSection === 'collab'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            협업·의뢰 ({COLLAB_REQUESTS.length})
          </button>
        </div>
      </div>

      {/* Section 1: 카피 배틀 */}
      {activeSection === 'battle' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {battles.map((battle) => {
            const totalVotes = battle.optionA.votes + battle.optionB.votes;
            const pctA = totalVotes ? Math.round((battle.optionA.votes / totalVotes) * 100) : 50;
            const pctB = 100 - pctA;
            const userVote = votedMap[battle.id];

            return (
              <section
                key={battle.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-indigo-600">{battle.channelLabel}</span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    총 {totalVotes}명 참여
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {battle.topic}
                </h2>

                {/* A/B Voting Cards */}
                <div className="space-y-2.5">
                  {(['A', 'B'] as const).map((side) => {
                    const opt = side === 'A' ? battle.optionA : battle.optionB;
                    const pct = side === 'A' ? pctA : pctB;
                    const isPicked = userVote === side;

                    return (
                      <button
                        key={side}
                        type="button"
                        onClick={() => handleVote(battle.id, side)}
                        className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                          isPicked
                            ? 'border-indigo-600 bg-indigo-50/60'
                            : 'border-slate-200 bg-[#F8F9FB] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <ThumbsUp
                              className={`w-3.5 h-3.5 ${
                                isPicked ? 'text-indigo-600' : 'text-slate-400'
                              }`}
                            />
                            {opt.label}
                          </span>
                          <span className="text-xs font-bold tabular-nums text-indigo-600">
                            {pct}% ({opt.votes}표)
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-900 leading-relaxed">
                          {opt.copy}
                        </p>
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isPicked ? 'bg-indigo-600' : 'bg-slate-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Comment Thread */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>피드백 댓글 ({battle.comments.length})</span>
                  </div>

                  <form
                    onSubmit={(e) => handleAddComment(e, battle.id)}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={commentInputs[battle.id] ?? ''}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({ ...prev, [battle.id]: e.target.value }))
                      }
                      placeholder="선택한 이유나 개선 아이디어를 남겨보세요"
                      className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                    <button
                      type="submit"
                      aria-label="댓글 등록"
                      className="min-h-[42px] min-w-[44px] px-3.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center transition-colors shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  <ul className="space-y-2">
                    {battle.comments.map((c) => (
                      <li
                        key={c.id}
                        className="rounded-xl bg-[#F8F9FB] px-3.5 py-2.5 text-xs text-slate-700"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-900">{c.author}</span>
                          <span className="text-slate-400">{c.timeLabel}</span>
                        </div>
                        <p className="leading-relaxed">{c.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Section 2: 협업·의뢰 리스트 */}
      {activeSection === 'collab' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLLAB_REQUESTS.map((req) => {
            const isApplied = Boolean(appliedCollabs[req.id]);
            return (
              <article
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-indigo-600">{req.channel}</span>
                    <span className="font-mono font-semibold text-amber-700 tabular-nums">
                      {req.deadline}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">{req.title}</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{req.brief}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">{req.requester}</span>
                    <span className="font-semibold text-slate-900">{req.reward}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCollab(req)}
                    disabled={isApplied}
                    className={`w-full min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      isApplied
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-900 hover:bg-indigo-600 text-white'
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>제안서 전달 완료</span>
                      </>
                    ) : (
                      <>
                        <Briefcase className="w-4 h-4" />
                        <span>카피 제안·지원하기</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Collab Proposal Modal */}
      {selectedCollab && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedCollab(null)}
        >
          <form
            onSubmit={handleSubmitCollab}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-indigo-600">
                  {selectedCollab.requester}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedCollab.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCollab(null)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="collab-proposal" className="block text-xs font-semibold text-slate-700 mb-1.5">
                한 줄 카피 시안 또는 지원 메시지
              </label>
              <textarea
                id="collab-proposal"
                rows={4}
                required
                value={proposalText}
                onChange={(e) => setProposalText(e.target.value)}
                placeholder="예: 첫 문장 시안과 함께 참여 의사를 남겨보세요..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
            >
              제안 전달하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
