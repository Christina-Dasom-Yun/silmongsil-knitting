import { useState } from 'react';
import * as U from '../utils/calendarUtils';
import { doodles } from '../utils/doodles';
import { Doodle, MonthButton, NoteModal } from './NoteUI';

const fmtTime = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(m).padStart(2, '0')}`;
};

const byDateTime = (a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`);

const MeetingCard = ({ meeting, onClick, showDate = true }) => (
  <button onClick={onClick} className="w-full text-left px-4 py-3.5 bg-[#EFF7F0] shadow-[1px_3px_7px_rgba(120,80,60,0.16)] hover:brightness-[0.98]">
    <span className="block font-jua text-[19px] leading-snug break-words">{meeting.title}</span>
    <span className="block text-[13px] text-ink-soft mt-1 break-words">
      {[showDate && U.fmtKor(U.parseDate(meeting.date)), fmtTime(meeting.time), meeting.location].filter(Boolean).join(' · ')}
    </span>
  </button>
);

function MeetingForm({ initial, date, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    date: initial?.date || date,
    time: initial?.time || '',
    location: initial?.location || '',
    memo: initial?.memo || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) { alert('모임 이름을 입력해주세요'); return; }
    setSaving(true);
    try {
      await onSave({ ...form, title, location: form.location.trim(), memo: form.memo.trim() });
      onClose();
    } catch (err) {
      console.error('모임 저장 오류:', err);
      alert('저장에 실패했습니다. 다시 시도해주세요.');
      setSaving(false);
    }
  };

  const optional = <span className="font-normal text-ink-soft">(선택)</span>;

  return (
    <NoteModal title={initial ? '모임 수정' : '모임 등록'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block"><span className="field-label">모임 이름 <span className="font-normal text-ink-soft">(필수)</span></span>
          <input value={form.title} onChange={set('title')} placeholder="예: 1월 정기모임" className="field" required />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block min-w-0"><span className="field-label">날짜</span>
            <input type="date" value={form.date} onChange={set('date')} className="field" required />
          </label>
          <label className="block min-w-0"><span className="field-label">시간 {optional}</span>
            <input type="time" value={form.time} onChange={set('time')} className="field" />
          </label>
        </div>
        <label className="block"><span className="field-label">장소 {optional}</span>
          <input value={form.location} onChange={set('location')} placeholder="예: 홍대 카페" className="field" />
        </label>
        <label className="block"><span className="field-label">메모 {optional}</span>
          <textarea value={form.memo} onChange={set('memo')} rows="2" placeholder="예: 준비물, 회비" className="field resize-none" />
        </label>
        <div className="flex gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="btn-plain">취소</button>
          <button type="submit" disabled={saving} className="btn-note flex-1">{saving ? '저장 중...' : initial ? '저장' : '등록'}</button>
        </div>
      </form>
    </NoteModal>
  );
}

function MeetingDetail({ meeting, onEdit, onDelete, onClose }) {
  const rows = [
    ['날짜', U.fmtKor(U.parseDate(meeting.date))],
    ['시간', fmtTime(meeting.time)],
    ['장소', meeting.location],
    ['메모', meeting.memo],
  ].filter(([, value]) => value);

  const handleDelete = async () => {
    if (!confirm('이 모임을 삭제할까요?')) return;
    try {
      await onDelete(meeting.id);
      onClose();
    } catch (err) {
      console.error('모임 삭제 오류:', err);
      alert('삭제에 실패했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <NoteModal title={meeting.title} onClose={onClose}>
      <dl className="space-y-2.5 mb-5 text-[15px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-4">
            <dt className="text-ink-soft flex-shrink-0">{label}</dt>
            <dd className="min-w-0 break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2.5">
        <button onClick={onEdit} className="btn-note flex-1">수정하기</button>
        <button onClick={handleDelete} className="btn-plain text-rose-ink">삭제하기</button>
      </div>
    </NoteModal>
  );
}

const MeetingCalendar = ({ meetings, onAdd, onUpdate, onDelete, currentUserId }) => {
  const today = new Date();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  // { type: 'day' | 'detail' | 'form', date?, id? }
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);
  const moveMonth = (n) => setCursor(c => new Date(c.getFullYear(), c.getMonth() + n, 1));

  const grid = U.buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
  const cells = grid.slice(0, grid.slice(35).some(c => c.inMonth) ? 42 : 35);
  const sorted = [...meetings].sort(byDateTime);
  const meetingsOn = (date) => sorted.filter(m => m.date === date);
  const monthList = sorted.filter(m => m.date.startsWith(U.fmtDate(cursor).slice(0, 7)));
  const selected = modal?.id ? meetings.find(m => m.id === modal.id) : null;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-jua text-2xl md:text-[28px]">모임 달력</h2>
        <button onClick={() => setModal({ type: 'form', date: U.fmtDate(today) })} className="btn-note">모임 등록</button>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_330px] gap-8 items-start">
        <section aria-label="모임 달력" className="min-w-0">
          <div className="flex items-center justify-center gap-2 md:gap-3 mb-2">
            <MonthButton onClick={() => moveMonth(-1)} label="이전 달" d="M15 19l-7-7 7-7" />
            <h3 className="font-jua text-xl md:text-2xl min-w-[130px] text-center">{cursor.getFullYear()}년 {U.MONTHS_KO[cursor.getMonth()]}</h3>
            <MonthButton onClick={() => moveMonth(1)} label="다음 달" d="M9 5l7 7-7 7" />
            <button onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))} className="min-h-[44px] px-2 text-sm font-medium text-rose-ink hover:underline underline-offset-4">오늘</button>
          </div>
          <div className="grid grid-cols-7 text-[13px] md:text-sm font-medium text-center pb-2">
            {U.DAYS_KO.map((d, i) => (
              <span key={d} className={i === 0 ? 'text-[#A8474F]' : i === 6 ? 'text-[#4F6D93]' : 'text-ink-soft'}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map(({ date, inMonth }) => {
              const dateStr = U.fmtDate(date);
              const items = meetingsOn(dateStr);
              const isToday = U.sameDay(date, today);
              const dow = date.getDay();
              const color = !inMonth ? 'text-[#8F7568]' : dow === 0 ? 'text-[#A8474F]' : dow === 6 ? 'text-[#4F6D93]' : 'text-ink';
              return (
                <button key={dateStr} onClick={() => setModal({ type: 'day', date: dateStr })}
                  aria-label={`${U.fmtKor(date)}${isToday ? ' 오늘' : ''}${items.length ? `, ${items.map(m => m.title).join(', ')}` : ''}`}
                  className="min-w-0 min-h-[62px] md:min-h-[88px] flex flex-col items-center gap-1 px-0.5 pt-1.5 pb-1 border-t border-[#E8D2C0] text-sm md:text-[15px] hover:bg-paper-kraft transition-colors">
                  <span className={isToday
                    ? 'w-[30px] h-[27px] leading-[23px] border-2 border-rose-deep rounded-[52%_46%_55%_44%] font-semibold text-rose-ink'
                    : `leading-[27px] ${color}`}>{date.getDate()}</span>
                  {items.slice(0, 2).map(m => (
                    <span key={m.id} className="w-full h-[9px] md:h-[23px] md:px-1.5 bg-[#B7E0CE] border-b-[2.5px] border-[#6BC4A0] rounded-[2px_5px_3px_6px] text-left overflow-hidden">
                      <span className="hidden md:block truncate text-[13px] leading-5 font-semibold text-ink-dark">{m.title}</span>
                    </span>
                  ))}
                  {items.length > 2 && <span className="text-[11px] leading-none text-ink-soft font-semibold">+{items.length - 2}</span>}
                </button>
              );
            })}
          </div>
        </section>

        <aside className="min-w-0">
          <h3 className="font-jua text-xl mb-3">이 달의 모임</h3>
          {monthList.length === 0 ? (
            <div className="py-10 text-center">
              <Doodle src={doodles.buttons} className="w-16 h-16 mx-auto mb-3" />
              <p className="text-ink-soft">등록된 모임이 없어요</p>
            </div>
          ) : (
            <div className="space-y-3">
              {monthList.map(m => <MeetingCard key={m.id} meeting={m} onClick={() => setModal({ type: 'detail', id: m.id })} />)}
            </div>
          )}
        </aside>
      </div>

      {modal?.type === 'day' && (
        <NoteModal title={U.fmtKor(U.parseDate(modal.date))} onClose={closeModal}>
          <div className="space-y-3 mb-5">
            {meetingsOn(modal.date).map(m => (
              <MeetingCard key={m.id} meeting={m} showDate={false} onClick={() => setModal({ type: 'detail', id: m.id })} />
            ))}
            {meetingsOn(modal.date).length === 0 && <p className="py-4 text-center text-ink-soft">등록된 모임이 없어요</p>}
          </div>
          <button onClick={() => setModal({ type: 'form', date: modal.date })} className="btn-note w-full">이 날 모임 등록</button>
        </NoteModal>
      )}
      {modal?.type === 'detail' && selected && (
        <MeetingDetail meeting={selected} onEdit={() => setModal({ type: 'form', id: selected.id })} onDelete={onDelete} onClose={closeModal} />
      )}
      {modal?.type === 'form' && (!modal.id || selected) && (
        <MeetingForm
          initial={selected}
          date={modal.date}
          onSave={(data) => selected ? onUpdate(selected.id, data) : onAdd({ ...data, authorId: currentUserId })}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default MeetingCalendar;
