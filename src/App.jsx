import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import Header from './components/Header';
import MemberCard from './components/MemberCard';
import HamtteuCalendar from './components/HamtteuCalendar';
import MeetingCalendar from './components/MeetingCalendar';
import ArchiveGallery from './components/ArchiveGallery';
import UserSelectionModal from './components/UserSelectionModal';
import TopTabBar from './components/TopTabBar';
import { useMembers } from './hooks/useMembers';
import { usePhotos } from './hooks/usePhotos';
import { useMemoryPhotos } from './hooks/useMemoryPhotos';
import { useHamtteu } from './hooks/useHamtteu';
import { useMeetings } from './hooks/useMeetings';
import { useWishlist } from './hooks/useWishlist';
import { useUser } from './contexts/UserContext';

function App() {
  // Firebase hooks
  const { members, loading: membersLoading, updateMember } = useMembers();
  const { photos, uploading, uploadPhoto, deletePhoto, updatePhoto } = usePhotos();
  const { memoryPhotos, uploading: memoryUploading, uploadMemoryPhoto, deleteMemoryPhoto } = useMemoryPhotos();
  const { hamtteus, addHamtteu, updateHamtteu, deleteHamtteu } = useHamtteu();
  const { meetings, addMeeting, updateMeeting, deleteMeeting } = useMeetings();
  const { wishlist, addWish, updateWish, deleteWish, toggleLike } = useWishlist();

  // User context
  const { currentUserId, selectUser, isLoading: userLoading } = useUser();

  // Tab state with migration from old tab IDs
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('silmongsil_active_tab');
    const migrationMap = { records: 'plans', meeting: 'attendance' };
    const migrated = migrationMap[saved] || saved;
    const validTabs = ['plans', 'hamtteu', 'meetings', 'gallery'];
    return validTabs.includes(migrated) ? migrated : 'plans';
  });

  // Show user selection modal if no user is selected and members are loaded
  const showUserSelection = !userLoading && !currentUserId && !membersLoading && members.length > 0;

  // 내 카드는 따로, 나머지 멤버는 원래 순서대로
  const ownMember = members.find((m) => m.id === currentUserId);
  const otherMembers = members.filter((m) => m.id !== currentUserId);

  const renderMemberCard = (member) => (
    <MemberCard
      key={member.id}
      member={member}
      index={members.indexOf(member)}
      onUpdate={updateMember}
      currentUserId={currentUserId}
      onUploadPhoto={uploadPhoto}
      photos={photos}
    />
  );

  // Tab transition animation
  const tabVariants = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -12 }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'plans':
        return (
          <motion.div
            key="plans"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <h2 className="font-jua text-2xl md:text-[28px] mb-6">실몽실 뜨케줄</h2>
            {membersLoading ? (
              <p className="text-center py-12 text-ink-soft">멤버 정보를 불러오는 중...</p>
            ) : members.length === 0 ? (
              <div className="text-center py-12">
                <p className="mb-2">아직 등록된 멤버가 없습니다.</p>
                <p className="text-sm text-ink-soft">Firebase Console에서 멤버를 추가해주세요.</p>
              </div>
            ) : (
              <div className={ownMember ? 'grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5 lg:gap-7 items-start' : ''}>
                {ownMember && renderMemberCard(ownMember)}
                <div className="grid md:grid-cols-2 gap-3.5 items-start">
                  {otherMembers.map(renderMemberCard)}
                </div>
              </div>
            )}
          </motion.div>
        );

      case 'hamtteu':
        return (
          <motion.div
            key="hamtteu"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <HamtteuCalendar
              hamtteus={hamtteus}
              onAdd={addHamtteu}
              onUpdate={updateHamtteu}
              onDelete={deleteHamtteu}
              currentUserId={currentUserId}
              members={members}
              wishlist={wishlist}
              onAddWish={addWish}
              onUpdateWish={updateWish}
              onDeleteWish={deleteWish}
              onToggleLike={toggleLike}
            />
          </motion.div>
        );

      case 'meetings':
        return (
          <motion.div
            key="meetings"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <MeetingCalendar
              meetings={meetings}
              onAdd={addMeeting}
              onUpdate={updateMeeting}
              onDelete={deleteMeeting}
              currentUserId={currentUserId}
            />
          </motion.div>
        );

      case 'gallery':
        return (
          <motion.div
            key="gallery"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <ArchiveGallery
              photos={photos}
              uploading={uploading}
              onUploadPhoto={uploadPhoto}
              onDeletePhoto={deletePhoto}
              onUpdatePhoto={updatePhoto}
              memoryPhotos={memoryPhotos}
              memoryUploading={memoryUploading}
              onUploadMemoryPhoto={uploadMemoryPhoto}
              onDeleteMemoryPhoto={deleteMemoryPhoto}
              currentUserId={currentUserId}
              members={members}
            />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen note-grid text-ink">
      {/* Header - scrolls normally */}
      <Header />

      {/* Tab Bar - fixed at top */}
      <div className="sticky top-0 z-30">
        <TopTabBar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Tab Content - 노트 종이 */}
      <div className="max-w-[1208px] mx-auto px-2 md:px-6">
        <main className="min-h-[60vh] bg-paper border-x-[1.5px] border-b-[1.5px] border-line rounded-b-md shadow-[0_5px_16px_rgba(120,80,60,0.13)] px-4 md:px-[30px] pt-5 md:pt-7 pb-8 md:pb-10">
          <AnimatePresence mode="wait">
            {renderTabContent()}
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-ink-soft text-sm">
          실몽실 뜨개모임 © 2026 All rights reserved.
        </p>
      </footer>

      {/* User Selection Modal */}
      {showUserSelection && (
        <UserSelectionModal
          members={members}
          onSelectUser={selectUser}
        />
      )}
    </div>
  );
}

export default App;
