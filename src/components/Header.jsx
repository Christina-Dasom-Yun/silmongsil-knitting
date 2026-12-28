import { useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useMembers } from '../hooks/useMembers';
import { isAdmin } from '../utils/adminUtils';
import { doodles } from '../utils/doodles';
import { Doodle } from './NoteUI';

const Header = () => {
  const [groupName, setGroupName] = useState('실몽실 뜨개모임');
  const [isEditing, setIsEditing] = useState(false);
  const { currentUserId, clearUser } = useUser();
  const { members } = useMembers();

  // Find current user's member info
  const currentMember = members.find(m => m.id === currentUserId);
  const isUserAdmin = isAdmin(members, currentUserId);

  const handleChangeUser = () => {
    if (confirm('다른 멤버로 변경하시겠습니까?')) {
      clearUser();
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <div className="max-w-[1208px] mx-auto px-6 md:px-9 pt-7 pb-4 md:pt-8 md:pb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0">
          <Doodle src={doodles.ball} className="hidden md:block w-24" />
          <div className="min-w-0">
            {isEditing ? (
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                onBlur={() => setIsEditing(false)}
                aria-label="모임 이름"
                className="field font-jua text-2xl md:text-4xl"
                autoFocus
              />
            ) : (
              <h1
                onClick={() => setIsEditing(true)}
                className="font-jua text-[28px] md:text-[38px] leading-tight cursor-pointer hover:text-rose-ink transition-colors"
              >
                {groupName}
              </h1>
            )}
            <p className="text-sm md:text-base text-ink-soft mt-1">뜨친자들 안녕?</p>
            {currentMember && (
              <button onClick={handleChangeUser} className="md:hidden min-h-[44px] text-sm text-ink-soft">
                {currentMember.name}님{isUserAdmin && ' (관리자)'} · <span className="underline underline-offset-4">변경</span>
              </button>
            )}
          </div>
        </div>

        <Doodle src={doodles.ball} className="md:hidden w-[84px]" />
        {currentMember && (
          <button onClick={handleChangeUser} className="hidden md:block min-h-[44px] text-[15px] text-ink-soft hover:text-rose-ink flex-shrink-0">
            {currentMember.name}님{isUserAdmin && ' (관리자)'} · <span className="underline underline-offset-4">변경</span>
          </button>
        )}
      </div>
    </motion.header>
  );
};

export default Header;
