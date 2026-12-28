import { useState } from 'react';
import { motion } from 'framer-motion';
import { Doodle, Tape } from './NoteUI';
import { doodleAt } from '../utils/doodles';

const UserSelectionModal = ({ members, onSelectUser }) => {
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const selectedMember = members.find((m) => m.id === selectedMemberId);

  const handleConfirm = () => {
    if (selectedMemberId) {
      onSelectUser(selectedMemberId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-cocoa/60 flex items-center justify-center px-3 py-6">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="이름 선택"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative w-full max-w-2xl note-grid rounded-md shadow-2xl text-ink"
      >
        <Tape width={110} />
        <div className="max-h-[calc(100dvh-3rem)] flex flex-col px-5 md:px-8 pt-8 pb-5">
          <div className="text-center mb-4">
            <h2 className="font-jua text-[28px] leading-tight">환영합니다!</h2>
            <p className="mt-2">본인의 이름을 선택해주세요</p>
            <p className="text-sm text-ink-soft">선택하신 카드만 수정할 수 있습니다</p>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-5 gap-2.5 overflow-y-auto min-h-0 p-1">
            {members.map((member, index) => {
              const selected = selectedMemberId === member.id;
              return (
                <button
                  key={member.id}
                  onClick={() => setSelectedMemberId(member.id)}
                  aria-pressed={selected}
                  className={`relative h-28 px-1 rounded flex flex-col items-center justify-center gap-2 transition-colors ${
                    selected
                      ? 'bg-rose-pale border-2 border-rose-ink'
                      : 'bg-paper border border-[#E3CBB8] hover:bg-paper-kraft'
                  }`}
                >
                  <Doodle src={doodleAt(index)} className="w-14 h-12" />
                  <span className="font-jua text-[17px] max-w-full truncate">{member.name}</span>
                  {selected && (
                    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" className="absolute top-1 right-1">
                      <path d="M6 13.500l5 5L21 6.500" fill="none" stroke="#C2555C" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>

          <button onClick={handleConfirm} disabled={!selectedMemberId} className="btn-note w-full mt-4 min-h-[52px] text-lg">
            {selectedMember ? `${selectedMember.name}(으)로 시작하기` : '멤버를 선택해주세요'}
          </button>
          <p className="text-[13px] text-ink-soft text-center mt-2.5">
            다음에 다시 방문하셔도 선택이 기억됩니다
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default UserSelectionModal;
