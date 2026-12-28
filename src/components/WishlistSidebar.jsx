import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as U from '../utils/calendarUtils';
import { doodles } from '../utils/doodles';
import { Doodle, NoteModal } from './NoteUI';

const TODAY = new Date();

const Heart = ({ filled }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={filled ? '#D9656B' : 'none'} stroke={filled ? '#8A3B43' : 'currentColor'} strokeWidth="1.8" strokeLinejoin="round">
    <path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.500 4 11 5.200 12 7c1-1.800 2.500-3 4.500-3C19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.800z" />
  </svg>
);

// ── Add Modal ──
function WishAddModal({ onSave, onClose }) {
  const [form, setForm] = useState({ patternName: '', description: '', recommendedYarn: '' });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.patternName.trim()) { alert('도안이름을 입력해주세요'); return; }
    onSave(form);
  };

  return (
    <NoteModal title="하고 싶은 함뜨 추가" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
          <label className="block"><span className="field-label">도안이름 <span className="font-normal text-ink-soft">(필수)</span></span>
            <input value={form.patternName} onChange={set('patternName')} placeholder="예: 봄빛 가디건" className="field" required />
          </label>
          <label className="block"><span className="field-label">함뜨설명 <span className="font-normal text-ink-soft">(선택)</span></span>
            <textarea value={form.description} onChange={set('description')} rows="2" placeholder="어떤 함뜨인지 간단히 설명해주세요" className="field resize-none" />
          </label>
          <label className="block"><span className="field-label">추천실 <span className="font-normal text-ink-soft">(선택)</span></span>
            <input value={form.recommendedYarn} onChange={set('recommendedYarn')} placeholder="예: Isager Spinni" className="field" />
          </label>
        <div className="flex gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="btn-plain">취소</button>
          <button type="submit" className="btn-note flex-1">추가</button>
        </div>
      </form>
    </NoteModal>
  );
}

// ── Detail Modal ──
function WishDetailModal({ wish, members, currentUserId, onToggleLike, onDelete, onUpdate, onStartHamtteu, onClose }) {
  const [showStartForm, setShowStartForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ patternName: wish.patternName, description: wish.description || '', recommendedYarn: wish.recommendedYarn || '' });
  const [startDate, setStartDate] = useState(U.fmtDate(TODAY));
  const [endDate, setEndDate] = useState(U.fmtDate(TODAY));
  const editSet = (k) => (e) => setEditForm(f => ({ ...f, [k]: e.target.value }));

  const likes = wish.likes || [];
  const isLiked = likes.includes(currentUserId);
  const author = members?.find(m => m.id === wish.authorId)?.name || '알 수 없음';
  const likerNames = likes.map(uid => members?.find(m => m.id === uid)?.name || '?');

  const handleStart = () => {
    if (endDate < startDate) { alert('종료일이 시작일보다 빠를 수 없어요'); return; }
    onStartHamtteu({
      title: wish.patternName,
      pattern: wish.patternName,
      startDate,
      endDate,
      color: 'pink',
      coverColor: '#F2889B',
      yarn: wish.recommendedYarn || '',
      needle: '',
      difficulty: '초급',
      participants: likerNames.filter(n => n !== '?'),
      description: wish.description || '',
    });
    onClose();
  };

  const isMine = wish.authorId === currentUserId;

  return (
    <NoteModal title={wish.patternName} onClose={onClose}>
      <p className="text-sm text-ink-soft -mt-2 mb-4">{author} 님이 등록</p>
      <div className="space-y-4">
        {editing ? (
          <div className="space-y-4">
          <label className="block"><span className="field-label">도안이름 <span className="font-normal text-ink-soft">(필수)</span></span>
            <input value={editForm.patternName} onChange={editSet('patternName')} placeholder="예: 봄빛 가디건" className="field" required />
          </label>
          <label className="block"><span className="field-label">함뜨설명 <span className="font-normal text-ink-soft">(선택)</span></span>
            <textarea value={editForm.description} onChange={editSet('description')} rows="2" placeholder="어떤 함뜨인지 간단히 설명해주세요" className="field resize-none" />
          </label>
          <label className="block"><span className="field-label">추천실 <span className="font-normal text-ink-soft">(선택)</span></span>
            <input value={editForm.recommendedYarn} onChange={editSet('recommendedYarn')} placeholder="예: Isager Spinni" className="field" />
          </label>
            <div className="flex gap-2.5">
              <button onClick={() => setEditing(false)} className="btn-plain">취소</button>
              <button
                onClick={() => {
                  if (!editForm.patternName.trim()) { alert('도안이름을 입력해주세요'); return; }
                  onUpdate(wish.id, editForm);
                  setEditing(false);
                }}
                className="btn-note flex-1"
              >저장</button>
            </div>
          </div>
        ) : (
          <>
            {wish.description && (
              <div>
                <p className="field-label">설명</p>
                <p className="text-[15px] leading-relaxed whitespace-pre-line break-words">{wish.description}</p>
              </div>
            )}
            {wish.recommendedYarn && (
              <div>
                <p className="field-label">추천실</p>
                <p className="text-[15px] break-words">{wish.recommendedYarn}</p>
              </div>
            )}
          </>
        )}

        {/* Likes Section */}
        <div className="bg-paper-kraft border border-[#EAD3BF] p-4">
          <div className="flex items-center gap-3">
            <button onClick={() => onToggleLike(wish.id, currentUserId)} aria-pressed={isLiked} aria-label={`같이 하고 싶어요 ${likes.length}명`} className="btn-plain gap-1.5 px-4">
              <Heart filled={isLiked} />{likes.length}
            </button>
            <span className="text-sm text-ink-soft">
              {likes.length >= 2 ? '함뜨 시작 가능!' : '2명 이상이면 함뜨를 시작할 수 있어요'}
            </span>
          </div>
          {likerNames.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {likerNames.map((name, i) => (
                <span key={i} className="px-3 py-1 bg-paper border border-line-strong rounded-full text-sm">{name}</span>
              ))}
            </div>
          )}
        </div>

        {/* Start Hamtteu */}
        {likes.length >= 2 && (
          !showStartForm ? (
            <button onClick={() => setShowStartForm(true)} className="btn-note w-full">함뜨 시작하기</button>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block min-w-0"><span className="field-label">시작일</span>
                  <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="field" />
                </label>
                <label className="block min-w-0"><span className="field-label">종료일</span>
                  <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="field" />
                </label>
              </div>
              <div className="flex gap-2.5">
                <button onClick={() => setShowStartForm(false)} className="btn-plain">취소</button>
                <button onClick={handleStart} className="btn-note flex-1">달력에 등록</button>
              </div>
            </motion.div>
          )
        )}

        {isMine && !editing && (
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setEditing(true)} className="btn-plain">수정</button>
            <button onClick={() => { if (confirm('이 위시를 삭제할까요?')) { onDelete(wish.id); onClose(); } }} className="btn-plain text-rose-ink">삭제</button>
          </div>
        )}
      </div>
    </NoteModal>
  );
}

// ── Main WishlistSidebar ──
export default function WishlistSidebar({ wishlist, members, currentUserId, onAddWish, onUpdateWish, onDeleteWish, onToggleLike, onAddHamtteu }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [detailId, setDetailId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const sorted = [...(wishlist || [])].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
  const visible = showAll ? sorted : sorted.slice(0, 6);
  const detailWish = detailId ? sorted.find(w => w.id === detailId) : null;

  const handleAdd = async (form) => {
    await onAddWish({ ...form, likes: [], authorId: currentUserId });
    setShowAddModal(false);
  };

  const handleStartHamtteu = async (hamtteuData) => {
    await onAddHamtteu({ ...hamtteuData, authorId: currentUserId });
  };

  return (
    <>
      <button onClick={() => setShowAddModal(true)} className="w-full min-h-[48px] mb-3.5 font-jua text-[17px] text-rose-ink bg-paper-kraft border-[1.5px] border-dashed border-[#C99A8F] rounded-md hover:bg-rose-pale">
        + 하고 싶은 함뜨 추가
      </button>

      {sorted.length === 0 ? (
        <div className="py-10 text-center">
          <Doodle src={doodles.swatch} className="w-16 h-16 mx-auto mb-3" />
          <p className="text-ink-soft">아직 위시가 없어요</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map(wish => {
            const likes = wish.likes || [];
            const isLiked = likes.includes(currentUserId);
            const likerNames = likes.map(uid => members?.find(m => m.id === uid)?.name).filter(Boolean);
            return (
              <div key={wish.id} className="flex items-start bg-paper border border-[#E3CBB8] rounded-[3px] shadow-[1px_3px_6px_rgba(120,80,60,0.1)] hover:bg-paper-kraft transition-colors">
                <button onClick={() => setDetailId(wish.id)} className="flex-1 min-w-0 min-h-[56px] text-left pl-4 py-3">
                  <span className="block font-jua text-[17px] leading-snug break-words">{wish.patternName}</span>
                  {wish.description && <span className="block text-[13px] text-ink-soft truncate mt-0.5">{wish.description}</span>}
                  {likerNames.length > 0 && <span className="block text-[13px] text-ink-soft mt-1 break-words">{likerNames.join(', ')}</span>}
                </button>
                <button onClick={() => onToggleLike(wish.id, currentUserId)} aria-pressed={isLiked} aria-label={`${wish.patternName} 같이 하고 싶어요 ${likes.length}명`} className="min-w-[52px] h-[52px] inline-flex items-center justify-center gap-1 text-sm font-semibold flex-shrink-0">
                  <Heart filled={isLiked} />{likes.length}
                </button>
              </div>
            );
          })}
          {sorted.length > 6 && (
            <button onClick={() => setShowAll(!showAll)} className="w-full min-h-[44px] text-sm font-medium text-rose-ink hover:underline underline-offset-4">
              {showAll ? '접기' : `더보기 (${sorted.length - 6}개)`}
            </button>
          )}
        </div>
      )}

      {/* Modals — portal to body to escape aside overflow/backdrop-blur */}
      {createPortal(
        <>
          <AnimatePresence>
            {showAddModal && <WishAddModal onSave={handleAdd} onClose={() => setShowAddModal(false)} />}
          </AnimatePresence>
          <AnimatePresence>
            {detailWish && (
              <WishDetailModal
                wish={detailWish}
                members={members}
                currentUserId={currentUserId}
                onToggleLike={onToggleLike}
                onDelete={onDeleteWish}
                onUpdate={onUpdateWish}
                onStartHamtteu={handleStartHamtteu}
                onClose={() => setDetailId(null)}
              />
            )}
          </AnimatePresence>
        </>,
        document.body
      )}
    </>
  );
}
