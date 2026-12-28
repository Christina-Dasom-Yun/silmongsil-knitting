import { AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { doodles } from '../utils/doodles';
import { Doodle, NoteModal, PhotoPicker, Tape } from './NoteUI';

const TILT = [-1.2, 0.9, 0.7, -1, -0.8, 1.2];

const ArchiveGallery = ({
  photos, onDeletePhoto, onUpdatePhoto, onUploadPhoto, uploading,
  memoryPhotos, memoryUploading, onUploadMemoryPhoto, onDeleteMemoryPhoto,
  currentUserId, members
}) => {
  const [galleryTab, setGalleryTab] = useState('works'); // 'works' or 'memories'
  const [filterMode, setFilterMode] = useState(() => {
    return localStorage.getItem('silmongsil_gallery_filter') || 'all';
  });
  const [displayCount, setDisplayCount] = useState(12);
  const [memoryDisplayCount, setMemoryDisplayCount] = useState(12);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [editedPhotoData, setEditedPhotoData] = useState({ yarn: '', pattern: '', caption: '' });
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({ file: null, preview: null, projectTitle: '', caption: '', yarn: '', pattern: '' });
  // Memory upload
  const [showMemoryUploadModal, setShowMemoryUploadModal] = useState(false);
  const [memoryUploadData, setMemoryUploadData] = useState({ file: null, preview: null, title: '', caption: '', date: new Date().toISOString().split('T')[0] });

  const currentMember = members?.find(m => m.id === currentUserId);

  // Works upload
  const handleUploadFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUploadData(prev => ({ ...prev, file, preview: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async () => {
    if (!uploadData.file || !uploadData.projectTitle.trim() || !onUploadPhoto) return;
    try {
      await onUploadPhoto(uploadData.file, {
        authorId: currentUserId,
        authorName: currentMember?.name || '익명',
        projectTitle: uploadData.projectTitle.trim(),
        caption: uploadData.caption,
        yarn: uploadData.yarn,
        pattern: uploadData.pattern,
        date: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
        tags: ['완성작']
      });
      alert('사진이 업로드되었습니다!');
      setUploadData({ file: null, preview: null, projectTitle: '', caption: '', yarn: '', pattern: '' });
      setShowUploadModal(false);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('업로드에 실패했습니다. 다시 시도해주세요.');
    }
  };

  // Memory upload
  const handleMemoryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setMemoryUploadData(prev => ({ ...prev, file, preview: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleMemoryUploadSubmit = async () => {
    if (!memoryUploadData.file || !memoryUploadData.title.trim() || !onUploadMemoryPhoto) return;
    try {
      await onUploadMemoryPhoto(memoryUploadData.file, {
        title: memoryUploadData.title.trim(),
        caption: memoryUploadData.caption,
        date: memoryUploadData.date.replace(/-/g, '.'),
        authorId: currentUserId,
        authorName: currentMember?.name || '익명',
      });
      alert('추억 사진이 업로드되었습니다!');
      setMemoryUploadData({ file: null, preview: null, title: '', caption: '', date: new Date().toISOString().split('T')[0] });
      setShowMemoryUploadModal(false);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('업로드에 실패했습니다. 다시 시도해주세요.');
    }
  };

  useEffect(() => {
    localStorage.setItem('silmongsil_gallery_filter', filterMode);
  }, [filterMode]);

  const filteredPhotos = filterMode === 'mine'
    ? photos?.filter(photo => photo.authorId === currentUserId) || []
    : photos || [];

  const displayedPhotos = filteredPhotos.slice(0, displayCount);
  const hasMore = filteredPhotos.length > displayCount;
  const isLoading = photos === undefined || photos === null;

  // Memory photos
  const filteredMemoryPhotos = filterMode === 'mine'
    ? memoryPhotos?.filter(p => p.authorId === currentUserId) || []
    : memoryPhotos || [];
  const displayedMemoryPhotos = filteredMemoryPhotos.slice(0, memoryDisplayCount);
  const hasMoreMemory = filteredMemoryPhotos.length > memoryDisplayCount;

  const handleLoadMore = () => setDisplayCount(prev => prev + 12);
  const handleLoadMoreMemory = () => setMemoryDisplayCount(prev => prev + 12);

  useEffect(() => {
    setDisplayCount(12);
    setMemoryDisplayCount(12);
  }, [filterMode]);

  // Edit photo
  const handleEditPhoto = () => {
    setEditedPhotoData({
      yarn: selectedPhoto.yarn || '',
      pattern: selectedPhoto.pattern || '',
      caption: selectedPhoto.caption || ''
    });
    setIsEditingPhoto(true);
  };

  const handleCancelEdit = () => {
    setIsEditingPhoto(false);
    setEditedPhotoData({ yarn: '', pattern: '', caption: '' });
  };

  const handleSaveEdit = async () => {
    if (onUpdatePhoto && selectedPhoto) {
      try {
        await onUpdatePhoto(selectedPhoto.id, editedPhotoData);
        setSelectedPhoto({ ...selectedPhoto, ...editedPhotoData });
        setIsEditingPhoto(false);
      } catch (error) {
        console.error('Failed to update photo:', error);
        alert('사진 정보 수정에 실패했습니다.');
      }
    }
  };

  const renderPhotoGrid = (photoList, isMemory = false) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-7 md:gap-x-8 md:gap-y-10 pt-4 px-1 md:px-2">
      {photoList.map((photo, index) => {
        const title = photo.projectTitle || photo.title;
        return (
          <button
            key={photo.id}
            onClick={() => setSelectedPhoto({ ...photo, _isMemory: isMemory })}
            style={{ '--tilt': `${TILT[index % TILT.length]}deg` }}
            className="relative min-w-0 self-start bg-white p-2 pb-3 md:p-3 md:pb-4 text-center shadow-[1px_4px_12px_rgba(120,80,60,0.22)] rotate-[var(--tilt)] hover:rotate-0 transition-transform motion-reduce:transition-none"
          >
            <Tape width={64} rotate={index % 2 ? -3 : 3} />
            <img
              src={photo.imageUrl || photo.image}
              alt={title}
              loading="lazy"
              className="block w-full aspect-square object-cover bg-paper-kraft"
            />
            <span className="block font-jua text-[15px] md:text-xl leading-snug mt-2.5 md:mt-3.5 line-clamp-2 break-words">{title}</span>
            <span className="block text-xs md:text-sm text-ink-soft mt-0.5 truncate">
              {photo.authorName || photo.author}{photo.authorId === currentUserId && ' (나)'}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderEmpty = (doodle, text, sub) => (
    <div className="text-center py-16">
      <Doodle src={doodle} className="w-20 h-20 mx-auto mb-4" />
      <p>{text}</p>
      {sub && <p className="text-sm text-ink-soft mt-1">{sub}</p>}
    </div>
  );

  const renderMore = (left, onClick) => (
    <div className="text-center mt-10">
      <button onClick={onClick} className="btn-plain">더 보기 ({left}개 남음)</button>
    </div>
  );

  const closeDetail = () => { setSelectedPhoto(null); setIsEditingPhoto(false); };

  const infoRow = (label, value) => (
    <div className="flex gap-4 py-3 border-b border-line-soft">
      <dt className="w-20 flex-shrink-0 text-sm text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words text-[15px]">{value}</dd>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="font-jua text-2xl md:text-[28px]">갤러리</h2>
        <button onClick={() => galleryTab === 'works' ? setShowUploadModal(true) : setShowMemoryUploadModal(true)} className="btn-note">사진 올리기</button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-5">
          <button onClick={() => setGalleryTab('works')} aria-pressed={galleryTab === 'works'} className="marker-tab">작품</button>
          <button onClick={() => setGalleryTab('memories')} aria-pressed={galleryTab === 'memories'} className="marker-tab">추억</button>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setFilterMode('all')} aria-pressed={filterMode === 'all'} className="chip">전체</button>
          <button onClick={() => setFilterMode('mine')} aria-pressed={filterMode === 'mine'} className="chip">내 사진</button>
        </div>
      </div>

      {galleryTab === 'works' && (
        isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-7 md:gap-8 pt-4">
            {[...Array(6)].map((_, i) => <div key={i} className="aspect-[4/5] bg-paper-kraft animate-pulse motion-reduce:animate-none" />)}
          </div>
        ) : filteredPhotos.length === 0 ? (
          renderEmpty(doodles.mittens, filterMode === 'mine' ? '아직 올린 작품이 없어요' : '아직 작품 사진이 없어요')
        ) : (
          <>
            {renderPhotoGrid(displayedPhotos, false)}
            {hasMore && renderMore(filteredPhotos.length - displayCount, handleLoadMore)}
          </>
        )
      )}

      {galleryTab === 'memories' && (
        filteredMemoryPhotos.length === 0 ? (
          renderEmpty(doodles.ball, filterMode === 'mine' ? '아직 올린 추억이 없어요' : '아직 추억 사진이 없어요', '모임 사진을 올려보세요!')
        ) : (
          <>
            {renderPhotoGrid(displayedMemoryPhotos, true)}
            {hasMoreMemory && renderMore(filteredMemoryPhotos.length - memoryDisplayCount, handleLoadMoreMemory)}
          </>
        )
      )}

      {/* Photo Detail */}
      <AnimatePresence>
        {selectedPhoto && (
          <NoteModal title={selectedPhoto.projectTitle || selectedPhoto.title} onClose={closeDetail} maxWidth="max-w-xl">
            <p className="text-sm text-ink-soft -mt-2 mb-4">{selectedPhoto.authorName || selectedPhoto.author} · {selectedPhoto.date}</p>
            <div className="bg-white p-3 mb-4 shadow-[1px_4px_12px_rgba(120,80,60,0.22)]">
              <img src={selectedPhoto.imageUrl || selectedPhoto.image} alt={selectedPhoto.projectTitle || selectedPhoto.title} className="w-full h-auto max-h-[60vh] object-contain" />
            </div>

            {isEditingPhoto && !selectedPhoto._isMemory ? (
              <div className="space-y-4">
            <label className="block"><span className="field-label">사용한 실 <span className="font-normal text-ink-soft">(선택)</span></span>
              <input type="text" value={editedPhotoData.yarn} onChange={(e) => setEditedPhotoData(prev => ({ ...prev, yarn: e.target.value }))} placeholder="예: 람스울 울실" className="field" />
            </label>
            <label className="block"><span className="field-label">도안 <span className="font-normal text-ink-soft">(선택)</span></span>
              <input type="text" value={editedPhotoData.pattern} onChange={(e) => setEditedPhotoData(prev => ({ ...prev, pattern: e.target.value }))} placeholder="예: 자체제작" className="field" />
            </label>
            <label className="block"><span className="field-label">소감 <span className="font-normal text-ink-soft">(선택)</span></span>
              <textarea value={editedPhotoData.caption} onChange={(e) => setEditedPhotoData(prev => ({ ...prev, caption: e.target.value }))} placeholder="이 작품에 대한 소감을 남겨보세요" className="field resize-none" rows={3} />
            </label>
                <div className="flex gap-2.5">
                  <button onClick={handleCancelEdit} className="btn-plain">취소</button>
                  <button onClick={handleSaveEdit} className="btn-note flex-1">저장</button>
                </div>
              </div>
            ) : (
              <>
                {!selectedPhoto._isMemory && (selectedPhoto.yarn || selectedPhoto.pattern) && (
                  <dl className="border-t border-line-soft mb-4">
                    {selectedPhoto.yarn && infoRow('사용한 실', selectedPhoto.yarn)}
                    {selectedPhoto.pattern && infoRow('도안', selectedPhoto.pattern)}
                  </dl>
                )}
                {selectedPhoto.caption && (
                  <div className="bg-paper-kraft border border-[#EAD3BF] p-4 mb-4">
                    <h4 className="font-jua text-[17px] mb-1">소감</h4>
                    <p className="text-[15px] leading-[1.75] whitespace-pre-line break-words">{selectedPhoto.caption}</p>
                  </div>
                )}
              </>
            )}

            {selectedPhoto.authorId === currentUserId && !isEditingPhoto && (
              <div className="flex justify-end gap-2.5">
                {!selectedPhoto._isMemory && (
                  <button onClick={handleEditPhoto} className="btn-note flex-1">정보 수정하기</button>
                )}
                <button
                  onClick={() => {
                    if (window.confirm('정말 이 사진을 삭제하시겠습니까?')) {
                      if (selectedPhoto._isMemory) {
                        onDeleteMemoryPhoto(selectedPhoto.id, selectedPhoto.storagePath);
                      } else {
                        onDeletePhoto(selectedPhoto.id, selectedPhoto.storagePath);
                      }
                      setSelectedPhoto(null);
                    }
                  }}
                  className="btn-plain text-rose-ink"
                >
                  삭제하기
                </button>
              </div>
            )}
          </NoteModal>
        )}
      </AnimatePresence>

      {/* Works Upload */}
      <AnimatePresence>
        {showUploadModal && (
          <NoteModal title="작품 사진 올리기" onClose={() => setShowUploadModal(false)}>
            <div className="space-y-4">
              <PhotoPicker preview={uploadData.preview} onChange={handleUploadFileChange} onClear={() => setUploadData(prev => ({ ...prev, file: null, preview: null }))} doodle={doodles.mittens} />
            <label className="block"><span className="field-label">작품 이름 <span className="font-normal text-ink-soft">(필수)</span></span>
              <input type="text" value={uploadData.projectTitle} onChange={(e) => setUploadData(prev => ({ ...prev, projectTitle: e.target.value }))} placeholder="예: 꽈배기 가디건" className="field" />
            </label>
            <label className="block"><span className="field-label">사용한 실 <span className="font-normal text-ink-soft">(선택)</span></span>
              <input type="text" value={uploadData.yarn} onChange={(e) => setUploadData(prev => ({ ...prev, yarn: e.target.value }))} placeholder="예: 람스울 울실" className="field" />
            </label>
            <label className="block"><span className="field-label">도안 <span className="font-normal text-ink-soft">(선택)</span></span>
              <input type="text" value={uploadData.pattern} onChange={(e) => setUploadData(prev => ({ ...prev, pattern: e.target.value }))} placeholder="예: 자체제작" className="field" />
            </label>
            <label className="block"><span className="field-label">소감 <span className="font-normal text-ink-soft">(선택)</span></span>
              <textarea value={uploadData.caption} onChange={(e) => setUploadData(prev => ({ ...prev, caption: e.target.value }))} placeholder="이 작품에 대한 소감을 남겨보세요" className="field resize-none" rows={3} />
            </label>
              <button onClick={handleUploadSubmit} disabled={!uploadData.file || !uploadData.projectTitle.trim() || uploading} className="btn-note w-full min-h-[52px] text-lg">
                {uploading ? '업로드 중...' : '올리기'}
              </button>
            </div>
          </NoteModal>
        )}
      </AnimatePresence>

      {/* Memory Upload */}
      <AnimatePresence>
        {showMemoryUploadModal && (
          <NoteModal title="추억 사진 올리기" onClose={() => setShowMemoryUploadModal(false)}>
            <div className="space-y-4">
              <PhotoPicker preview={memoryUploadData.preview} onChange={handleMemoryFileChange} onClear={() => setMemoryUploadData(prev => ({ ...prev, file: null, preview: null }))} doodle={doodles.ball} />
            <label className="block"><span className="field-label">제목 <span className="font-normal text-ink-soft">(필수)</span></span>
              <input type="text" value={memoryUploadData.title} onChange={(e) => setMemoryUploadData(prev => ({ ...prev, title: e.target.value }))} placeholder="예: 12월 정기모임" className="field" />
            </label>
              <label className="block"><span className="field-label">날짜</span>
                <input type="date" value={memoryUploadData.date} onChange={(e) => setMemoryUploadData(prev => ({ ...prev, date: e.target.value }))} className="field" />
              </label>
            <label className="block"><span className="field-label">소감 <span className="font-normal text-ink-soft">(선택)</span></span>
              <textarea value={memoryUploadData.caption} onChange={(e) => setMemoryUploadData(prev => ({ ...prev, caption: e.target.value }))} placeholder="그날의 기억을 남겨보세요" className="field resize-none" rows={3} />
            </label>
              <button onClick={handleMemoryUploadSubmit} disabled={!memoryUploadData.file || !memoryUploadData.title.trim() || memoryUploading} className="btn-note w-full min-h-[52px] text-lg">
                {memoryUploading ? '업로드 중...' : '올리기'}
              </button>
            </div>
          </NoteModal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ArchiveGallery;
