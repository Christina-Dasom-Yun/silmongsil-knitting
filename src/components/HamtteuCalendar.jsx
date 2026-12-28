import { useState, useMemo } from 'react';
import * as U from '../utils/calendarUtils';
import { doodles } from '../utils/doodles';
import { getPlanForMonth } from '../data/hamtteuPlans';
import WishlistSidebar from './WishlistSidebar';
import { Doodle, NoteModal } from './NoteUI';

const TODAY = new Date();

// ── Color tokens ── (bar 값은 저장 데이터에도 쓰이므로 그대로 유지)
const COLOR_TOKENS = {
  pink:     { bar: '#F2889B', fill: '#F9C3CD', card: '#FFF1EE', doodle: doodles.ball },
  yellow:   { bar: '#E0C75A', fill: '#F0E2A2', card: '#FBF6E0', doodle: doodles.buttons },
  green:    { bar: '#6BC4A0', fill: '#B7E0CE', card: '#EFF7F0', doodle: doodles.hook },
  blue:     { bar: '#6AA3D8', fill: '#BAD5EE', card: '#EFF5FA', doodle: doodles.darning },
  purple:   { bar: '#A07ED4', fill: '#D3C1EC', card: '#F6F1FA', doodle: doodles.swatch },
  coral:    { bar: '#E89478', fill: '#F6CBBB', card: '#FDF1EA', doodle: doodles.mittens },
  teal:     { bar: '#5CBCB8', fill: '#B0DEDC', card: '#EDF7F6', doodle: doodles.needles },
};
const COLOR_NAMES = { pink: '분홍', yellow: '노랑', green: '초록', blue: '파랑', purple: '보라', coral: '코랄', teal: '청록' };
const DEFAULT_COLOR = COLOR_TOKENS.pink;
const getColorToken = (color) => COLOR_TOKENS[color] || DEFAULT_COLOR;
const STATUS_LABEL = { ongoing: '진행 중', upcoming: '예정', completed: '완료' };
const STATUS_TEXT = { ongoing: 'text-rose-ink', upcoming: 'text-[#3F6140]', completed: 'text-ink-soft' };

// ── Shared UI ──
const StatusText = ({ status }) => (
  <span className={`text-[13px] font-semibold whitespace-nowrap ${STATUS_TEXT[status]}`}>{STATUS_LABEL[status]}</span>
);

const FilterChip = ({ active, onClick, children }) => (
  <button onClick={onClick} aria-pressed={active} className="chip">{children}</button>
);

const MonthButton = ({ onClick, label, d }) => (
  <button onClick={onClick} aria-label={label} className="w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-rose-pale">
    <svg aria-hidden="true" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d={d} /></svg>
  </button>
);

const Progress = ({ pct, color }) => (
  <span className="block h-2.5 border border-[#BFA08E] rounded-[3px] bg-paper overflow-hidden">
    <span className="block h-full" style={{ width: pct + '%', background: color }}></span>
  </span>
);

const PlanCard = ({ plan }) => {
  const tok = getColorToken(plan.color);
  return (
    <div className="flex items-center gap-3.5 p-4 border-[1.5px] border-dashed border-line-strong" style={{ background: tok.card }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-jua text-[19px] leading-snug min-w-0 break-words">{plan.title}</span>
          <span className="text-[13px] font-semibold whitespace-nowrap text-ink-soft">계획</span>
        </div>
        <p className="text-[13px] text-ink-soft mt-1">{plan.months.join(', ')}월</p>
      </div>
      <Doodle src={tok.doodle} className="w-14 h-14" />
    </div>
  );
};

// ── Modals ──
function RegisterModal({ initial, onSave, onClose, onDelete, members }) {
  const [form, setForm] = useState(initial || {
    title: '', pattern: '', startDate: U.fmtDate(TODAY), endDate: U.fmtDate(TODAY),
    color: 'pink', yarn: '', needle: '', difficulty: '초급', participants: [], description: '',
  });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const toggleParticipant = (name) => {
    setForm(f => ({
      ...f,
      participants: f.participants.includes(name)
        ? f.participants.filter(p => p !== name)
        : [...f.participants, name]
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { alert('작품명을 입력해주세요'); return; }
    if (form.endDate < form.startDate) { alert('종료일이 시작일보다 빠를 수 없어요'); return; }
    onSave({ ...form, coverColor: getColorToken(form.color).bar });
  };

  return (
    <NoteModal title={initial ? '함뜨 수정' : '새 함뜨 등록'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block"><span className="field-label">작품명 <span className="font-normal text-ink-soft">(필수)</span></span>
          <input value={form.title} onChange={set('title')} placeholder="예: 봄빛 가디건" className="field" required />
        </label>
        <label className="block"><span className="field-label">패턴 <span className="font-normal text-ink-soft">(선택)</span></span>
          <input value={form.pattern} onChange={set('pattern')} placeholder="예: PetiteKnit · No Frills Cardigan" className="field" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block min-w-0"><span className="field-label">시작일</span>
            <input type="date" value={form.startDate} onChange={set('startDate')} className="field" required />
          </label>
          <label className="block min-w-0"><span className="field-label">종료일</span>
            <input type="date" value={form.endDate} onChange={set('endDate')} className="field" required />
          </label>
        </div>
        <fieldset>
          <legend className="field-label">대표 색상</legend>
          <div className="flex gap-1.5 flex-wrap">
            {Object.entries(COLOR_TOKENS).map(([key, tok]) => (
              <button key={key} type="button" onClick={() => setForm(f => ({ ...f, color: key }))}
                aria-pressed={form.color === key} aria-label={COLOR_NAMES[key]}
                className={`w-11 h-11 rounded-full p-1 border-2 ${form.color === key ? 'border-cocoa' : 'border-transparent'}`}>
                <span className="block w-full h-full rounded-full" style={{ background: tok.bar }}></span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="field-label">참여 멤버</legend>
          <div className="flex flex-wrap gap-2">
            {members.map(m => (
              <button key={m.id} type="button" onClick={() => toggleParticipant(m.name)} aria-pressed={form.participants.includes(m.name)} className="chip">
                {m.name}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block"><span className="field-label">설명 <span className="font-normal text-ink-soft">(선택)</span></span>
          <textarea value={form.description} onChange={set('description')} rows="2" placeholder="함뜨 진행 방식, 미팅 일정 등" className="field resize-none" />
        </label>
        <div className="flex gap-2.5 pt-1">
          {initial && onDelete && (
            <button type="button" onClick={() => { if (confirm('이 함뜨를 삭제할까요?')) { onDelete(initial.id); onClose(); } }} className="btn-plain text-rose-ink">삭제</button>
          )}
          <button type="button" onClick={onClose} className="btn-plain">취소</button>
          <button type="submit" className="btn-note flex-1">{initial ? '저장' : '등록'}</button>
        </div>
      </form>
    </NoteModal>
  );
}

function DetailModal({ hamtteu, onClose, onEdit, onDelete }) {
  if (!hamtteu) return null;
  const tok = getColorToken(hamtteu.color);
  const status = U.getStatus(hamtteu, TODAY);
  const start = U.parseDate(hamtteu.startDate), end = U.parseDate(hamtteu.endDate);
  const total = U.daysBetween(start, end) + 1;
  const elapsed = Math.max(0, Math.min(total, U.daysBetween(start, TODAY) + 1));
  const pct = Math.round((elapsed / total) * 100);
  return (
    <NoteModal title={hamtteu.title} onClose={onClose}>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0">
          <StatusText status={status} />
          {hamtteu.pattern && <p className="text-[15px] text-ink-soft mt-1 break-words">{hamtteu.pattern}</p>}
        </div>
        <Doodle src={tok.doodle} className="w-16 h-16" />
      </div>
      <div className="p-4 mb-4 border border-[#EAD3BF]" style={{ background: tok.card }}>
        <p className="text-[15px] mb-2.5">{U.fmtKor(start)} → {U.fmtKor(end)}</p>
        <Progress pct={pct} color={tok.bar} />
        <p className="text-[13px] text-ink-soft mt-2">
          {status === 'completed' ? `${total}일 동안 진행됨` : status === 'upcoming' ? `${U.daysBetween(TODAY, start)}일 후 시작` : `${total}일 중 ${elapsed}일째 (${pct}%)`}
        </p>
      </div>
      {hamtteu.description && <p className="text-[15px] leading-relaxed mb-4 whitespace-pre-line break-words">{hamtteu.description}</p>}
      {hamtteu.difficulty && <p className="text-[15px] mb-3"><span className="text-ink-soft mr-3">난이도</span>{hamtteu.difficulty}</p>}
      <p className="field-label">함뜨 친구들 {hamtteu.participants?.length || 0}명</p>
      <div className="flex flex-wrap gap-1.5 mb-5">
        {(hamtteu.participants || []).map(p => (
          <span key={p} className="px-3 py-1 bg-paper border border-line-strong rounded-full text-sm">{p}</span>
        ))}
      </div>
      <div className="flex gap-2.5">
        <button onClick={() => onEdit(hamtteu.id)} className="btn-note flex-1">수정하기</button>
        <button onClick={() => { if (confirm('이 함뜨를 삭제할까요?')) { onDelete(hamtteu.id); onClose(); } }} className="btn-plain text-rose-ink">삭제하기</button>
      </div>
    </NoteModal>
  );
}

function DayListModal({ date, items, onClose, onPick }) {
  if (!date) return null;
  return (
    <NoteModal title={U.fmtKor(date)} onClose={onClose}>
      {items.length === 0 ? (
        <div className="py-8 text-center">
          <Doodle src={doodles.needles} className="w-16 h-16 mx-auto mb-3" />
          <p className="text-ink-soft">진행 중인 함뜨가 없어요</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map(h => (
            <button key={h.id} onClick={() => onPick(h.id)} className="w-full text-left px-4 py-3 shadow hover:brightness-[0.98]" style={{ background: getColorToken(h.color).card }}>
              <span className="flex items-baseline gap-2">
                <span className="font-jua text-lg min-w-0 break-words">{h.title}</span>
                <StatusText status={U.getStatus(h, TODAY)} />
              </span>
              <span className="block text-[13px] text-ink-soft mt-0.5">{h.startDate.slice(5).replace('-', '/')} → {h.endDate.slice(5).replace('-', '/')} · {h.participants?.length || 0}명</span>
            </button>
          ))}
        </div>
      )}
    </NoteModal>
  );
}

// ── Main Calendar ──
const HamtteuCalendar = ({ hamtteus, onAdd, onUpdate, onDelete, currentUserId, members, wishlist, onAddWish, onUpdateWish, onDeleteWish, onToggleLike }) => {
  const list = hamtteus || [];
  console.log('[HamtteuCalendar] list:', list.length, list);
  const [cursor, setCursor] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [statusFilter, setStatusFilter] = useState('all');
  const [onlyMine, setOnlyMine] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [sidebarTab, setSidebarTab] = useState('monthly');

  const me = members?.find(m => m.id === currentUserId)?.name || '';

  const filtered = useMemo(() => {
    return list.filter(h => {
      if (onlyMine && !(h.participants || []).includes(me)) return false;
      if (statusFilter !== 'all' && U.getStatus(h, TODAY) !== statusFilter) return false;
      return true;
    });
  }, [list, onlyMine, statusFilter, me]);

  const goPrev = () => setCursor(c => new Date(c.getFullYear(), c.getMonth() - 1, 1));
  const goNext = () => setCursor(c => new Date(c.getFullYear(), c.getMonth() + 1, 1));
  const goToday = () => setCursor(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));

  const handleSave = async (formData) => {
    if (formData.id && list.find(h => h.id === formData.id)) {
      const { id, ...updates } = formData;
      await onUpdate(id, updates);
    } else {
      const { id, ...data } = formData;
      await onAdd({ ...data, authorId: currentUserId });
    }
    setShowRegister(false);
    setEditingId(null);
  };

  const handleDelete = async (id) => {
    await onDelete(id);
    setShowRegister(false);
    setEditingId(null);
  };

  const grid = useMemo(() => U.buildMonthGrid(cursor.getFullYear(), cursor.getMonth()), [cursor]);
  const dayLabels = U.DAYS_KO;
  const headerLabel = `${cursor.getFullYear()}년 ${U.MONTHS_KO[cursor.getMonth()]}`;

  // Lane layout for bars
  const weekLanes = useMemo(() => {
    const lanes = Array.from({ length: 6 }, () => []);
    const sorted = [...filtered].sort((a, b) => {
      const sa = U.parseDate(a.startDate), sb = U.parseDate(b.startDate);
      if (+sa !== +sb) return sa - sb;
      return U.daysBetween(sb, U.parseDate(b.endDate)) - U.daysBetween(sa, U.parseDate(a.endDate));
    });
    for (let w = 0; w < 6; w++) {
      const taken = [];
      for (const h of sorted) {
        const segs = U.sliceIntoWeeks(h, grid);
        const seg = segs.find(g => g.weekIndex === w);
        if (!seg) continue;
        let lane = 0;
        while (true) {
          const conflicts = (taken[lane] || []).some(t => !(seg.endCol < t.startCol || seg.startCol > t.endCol));
          if (!conflicts) break;
          lane++;
        }
        if (!taken[lane]) taken[lane] = [];
        taken[lane].push({ startCol: seg.startCol, endCol: seg.endCol });
        lanes[w].push({ hamtteu: h, seg, lane });
      }
    }
    return lanes;
  }, [filtered, grid]);

  const maxLanes = 4;

  const monthList = useMemo(() => {
    const ms = grid[0].date, me = grid[41].date;
    return filtered.filter(h => {
      const a = U.parseDate(h.startDate), b = U.parseDate(h.endDate);
      return !(b < ms || a > me);
    }).sort((a, b) => U.parseDate(a.startDate) - U.parseDate(b.startDate));
  }, [filtered, grid]);

  // 계획은 등록된 함뜨가 아니므로 필터를 걸면 숨김
  const plan = statusFilter === 'all' && !onlyMine ? getPlanForMonth(cursor) : null;

  const detailItem = detailId ? list.find(h => h.id === detailId) : null;
  const editingItem = editingId ? list.find(h => h.id === editingId) : null;
  const dayItems = selectedDate ? U.getOnDate(filtered, selectedDate) : [];

  const stats = useMemo(() => ({
    ongoing: list.filter(h => U.getStatus(h, TODAY) === 'ongoing').length,
    upcoming: list.filter(h => U.getStatus(h, TODAY) === 'upcoming').length,
    mine: list.filter(h => (h.participants || []).includes(me)).length,
  }), [list, me]);

  // 다음 달 날짜만 있는 마지막 줄은 그리지 않음
  const weekCount = grid.slice(35).some(c => c.inMonth) ? 6 : 5;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-jua text-2xl md:text-[28px]">함뜨 달력</h2>
        <button onClick={() => { setEditingId(null); setShowRegister(true); }} className="btn-note">함뜨 등록</button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <FilterChip active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>전체</FilterChip>
        <FilterChip active={statusFilter === 'ongoing'} onClick={() => setStatusFilter('ongoing')}>진행 중 {stats.ongoing}</FilterChip>
        <FilterChip active={statusFilter === 'upcoming'} onClick={() => setStatusFilter('upcoming')}>예정 {stats.upcoming}</FilterChip>
        <FilterChip active={statusFilter === 'completed'} onClick={() => setStatusFilter('completed')}>완료</FilterChip>
        <FilterChip active={onlyMine} onClick={() => setOnlyMine(v => !v)}>내 함뜨 {stats.mine}</FilterChip>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_330px] gap-8 items-start">
        {/* Calendar grid */}
        <section aria-label="달력" className="min-w-0 [--lane:13px] md:[--lane:27px]">
          <div className="flex items-center justify-center gap-2 md:gap-3 mb-2">
            <MonthButton onClick={goPrev} label="이전 달" d="M15 19l-7-7 7-7" />
            <h3 className="font-jua text-xl md:text-2xl min-w-[130px] text-center">{headerLabel}</h3>
            <MonthButton onClick={goNext} label="다음 달" d="M9 5l7 7-7 7" />
            <button onClick={goToday} className="min-h-[44px] px-2 text-sm font-medium text-rose-ink hover:underline underline-offset-4">오늘</button>
          </div>
          <div className="grid grid-cols-7 text-[13px] md:text-sm font-medium text-center pb-2">
            {dayLabels.map((d, idx) => (
              <span key={d} className={idx === 0 ? 'text-[#A8474F]' : idx === 6 ? 'text-[#4F6D93]' : 'text-ink-soft'}>{d}</span>
            ))}
          </div>
          {Array.from({ length: weekCount }).map((_, w) => {
            const lanes = weekLanes[w];
            const visible = lanes.filter(x => x.lane < maxLanes);
            const hidden = lanes.filter(x => x.lane >= maxLanes);
            const hiddenByDate = {};
            hidden.forEach(({ seg }) => { for (let c = seg.startCol; c <= seg.endCol; c++) hiddenByDate[c] = (hiddenByDate[c] || 0) + 1; });
            const laneCount = visible.reduce((n, x) => Math.max(n, x.lane + 1), 1);
            const height = `calc(44px + ${laneCount} * var(--lane) + ${hidden.length ? 14 : 0}px)`;
            return (
              <div key={w} className="relative border-t border-[#E8D2C0]">
                <div className="grid grid-cols-7">
                  {grid.slice(w * 7, w * 7 + 7).map((cell, i) => {
                    const isToday = U.sameDay(cell.date, TODAY);
                    const isSelected = selectedDate && U.sameDay(cell.date, selectedDate);
                    const dow = cell.date.getDay();
                    const color = !cell.inMonth ? 'text-[#8F7568]' : dow === 0 ? 'text-[#A8474F]' : dow === 6 ? 'text-[#4F6D93]' : 'text-ink';
                    return (
                      <button key={i} onClick={() => setSelectedDate(cell.date)} style={{ height }}
                        aria-label={`${U.fmtKor(cell.date)}${isToday ? ' 오늘' : ''}`}
                        className={`relative flex flex-col items-center pt-1.5 text-sm md:text-[15px] hover:bg-paper-kraft transition-colors ${isSelected ? 'bg-paper-kraft' : ''}`}>
                        <span className={isToday
                          ? 'w-[30px] h-[27px] leading-[23px] border-2 border-rose-deep rounded-[52%_46%_55%_44%] font-semibold text-rose-ink'
                          : `leading-[27px] ${color}`}>{cell.date.getDate()}</span>
                        {hiddenByDate[i] && <span className="absolute bottom-0 text-[11px] text-ink-soft font-semibold">+{hiddenByDate[i]}</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="absolute inset-0 pointer-events-none">
                  {visible.map(({ hamtteu: h, seg, lane }) => {
                    const tok = getColorToken(h.color);
                    return (
                      <button key={h.id + '-' + w} onClick={(e) => { e.stopPropagation(); setDetailId(h.id); }}
                        className="absolute pointer-events-auto h-[9px] md:h-[23px] px-2 text-left overflow-hidden rounded-[2px_5px_3px_6px] border-b-[2.5px] md:border-b-[3px] hover:brightness-95"
                        title={h.title} aria-label={h.title}
                        style={{
                          left: `calc(${seg.startCol} * 100% / 7 + 2px)`,
                          width: `calc(${seg.endCol - seg.startCol + 1} * 100% / 7 - 4px)`,
                          top: `calc(38px + ${lane} * var(--lane))`,
                          background: tok.fill,
                          borderColor: tok.bar,
                        }}>
                        <span className="hidden md:block truncate text-[13px] leading-5 font-semibold text-ink-dark">{h.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Side timeline */}
        <aside className="min-w-0">
          <div className="flex gap-5 mb-3">
            <button onClick={() => setSidebarTab('monthly')} aria-pressed={sidebarTab === 'monthly'} className="marker-tab">이 달의 함뜨</button>
            <button onClick={() => setSidebarTab('wishlist')} aria-pressed={sidebarTab === 'wishlist'} className="marker-tab">위시리스트</button>
          </div>

          {sidebarTab === 'monthly' ? (
            monthList.length === 0 && !plan ? (
              <div className="py-10 text-center">
                <Doodle src={doodles.needles} className="w-16 h-16 mx-auto mb-3" />
                <p className="text-ink-soft">표시할 함뜨가 없어요</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {plan && <PlanCard plan={plan} />}
                {monthList.map(h => {
                  const tok = getColorToken(h.color);
                  const status = U.getStatus(h, TODAY);
                  const start = U.parseDate(h.startDate), end = U.parseDate(h.endDate);
                  const total = U.daysBetween(start, end) + 1;
                  const elapsed = Math.max(0, Math.min(total, U.daysBetween(start, TODAY) + 1));
                  const pct = status === 'completed' ? 100 : status === 'upcoming' ? 0 : Math.round((elapsed / total) * 100);
                  return (
                    <button key={h.id} onClick={() => setDetailId(h.id)} className="w-full text-left flex items-center gap-3.5 p-4 shadow-[1px_3px_7px_rgba(120,80,60,0.16)] hover:brightness-[0.98]" style={{ background: tok.card }}>
                      <span className="flex-1 min-w-0">
                        <span className="flex items-baseline gap-2">
                          <span className="font-jua text-[19px] leading-snug min-w-0 break-words">{h.title}</span>
                          <StatusText status={status} />
                        </span>
                        <span className="block text-[13px] text-ink-soft mt-1 mb-2.5">{h.startDate.slice(5).replace('-', '/')} → {h.endDate.slice(5).replace('-', '/')} · {h.participants?.length || 0}명</span>
                        <Progress pct={pct} color={tok.bar} />
                      </span>
                      <Doodle src={tok.doodle} className="w-14 h-14" />
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <WishlistSidebar
              wishlist={wishlist}
              members={members}
              currentUserId={currentUserId}
              onAddWish={onAddWish}
              onUpdateWish={onUpdateWish}
              onDeleteWish={onDeleteWish}
              onToggleLike={onToggleLike}
              onAddHamtteu={onAdd}
            />
          )}
        </aside>
      </div>

      {/* Modals */}
      {selectedDate && <DayListModal date={selectedDate} items={dayItems} onClose={() => setSelectedDate(null)} onPick={(id) => { setSelectedDate(null); setDetailId(id); }} />}
      {detailItem && <DetailModal hamtteu={detailItem} onClose={() => setDetailId(null)} onEdit={(id) => { setDetailId(null); setEditingId(id); setShowRegister(true); }} onDelete={handleDelete} />}
      {showRegister && <RegisterModal initial={editingItem} members={members || []} onSave={handleSave} onClose={() => { setShowRegister(false); setEditingId(null); }} onDelete={handleDelete} />}
    </div>
  );
};

export default HamtteuCalendar;
