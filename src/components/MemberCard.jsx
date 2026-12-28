import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import YarnCheckbox from './YarnCheckbox';
import { Doodle, NoteModal, PhotoPicker, StitchCells, Tape } from './NoteUI';
import { doodleAt, doodles } from '../utils/doodles';
import { getBadge, getCompletedCount } from '../utils/badgeUtils';

const MemberCard = ({ member, index, onUpdate, currentUserId, onUploadPhoto, photos = [] }) => {
  const isOwnCard = currentUserId === member.id;
  const [isExpanded, setIsExpanded] = useState(isOwnCard);
  const [showPhotoUploadModal, setShowPhotoUploadModal] = useState(false);
  const [selectedProjectForPhoto, setSelectedProjectForPhoto] = useState(null);
  const [showUploadPrompt, setShowUploadPrompt] = useState(false);
  const [justCompletedProject, setJustCompletedProject] = useState(null);
  const [editingIdx, setEditingIdx] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [addingProject, setAddingProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const editInputRef = useRef(null);
  const addInputRef = useRef(null);

  // Convert legacy string array to object array with completion status
  const normalizeProjects = (projects) => {
    if (!projects || projects.length === 0) return [];
    if (typeof projects[0] === 'object' && projects[0] !== null && 'title' in projects[0] && 'completed' in projects[0]) {
      return projects.map(p => ({
        title: p.title || '',
        completed: p.title ? (p.completed || false) : false
      }));
    }
    return projects.map(p => ({
      title: typeof p === 'string' ? p : (p?.title || ''),
      completed: p?.completed || false
    }));
  };

  const projects = normalizeProjects(member.projects).filter(p => p.title);
  const completedCount = getCompletedCount(member);
  const totalCount = projects.length;
  const badge = getBadge(completedCount);

  // Focus input when editing
  useEffect(() => {
    if (editingIdx !== null && editInputRef.current) editInputRef.current.focus();
  }, [editingIdx]);
  useEffect(() => {
    if (addingProject && addInputRef.current) addInputRef.current.focus();
  }, [addingProject]);

  const getPhotoForProject = (projectTitle) => {
    return photos.find(
      photo => photo.authorId === member.id && photo.projectTitle === projectTitle
    );
  };

  const handleProjectToggle = async (idx) => {
    const allProjects = normalizeProjects(member.projects);
    // Find the actual index in the full array (including empty ones)
    const projectsWithTitle = [];
    const actualIndices = [];
    allProjects.forEach((p, i) => {
      if (p.title) {
        projectsWithTitle.push(p);
        actualIndices.push(i);
      }
    });
    const actualIdx = actualIndices[idx];
    if (actualIdx === undefined) return;

    const newProjects = [...allProjects];
    const wasCompleted = newProjects[actualIdx].completed;
    newProjects[actualIdx] = { ...newProjects[actualIdx], completed: !wasCompleted };

    const justCompleted = !wasCompleted;

    const completedTitles = newProjects
      .filter(p => p.completed && p.title)
      .map(p => p.title)
      .join(', ');

    if (onUpdate) {
      onUpdate(member.id, {
        projects: newProjects,
        review: { ...(member.review || {}), completed: completedTitles }
      }).catch(err => console.error('Failed to update project:', err));
    }

    if (justCompleted && isOwnCard && newProjects[actualIdx].title) {
      const hasPhoto = photos.some(
        photo => photo.authorId === member.id && photo.projectTitle === newProjects[actualIdx].title
      );
      if (!hasPhoto) {
        setJustCompletedProject(newProjects[actualIdx]);
        setShowUploadPrompt(true);
      }
    }
  };

  // Inline edit: start
  const startEditing = (idx) => {
    if (!isOwnCard) return;
    setEditingIdx(idx);
    setEditingValue(projects[idx].title);
  };

  // Inline edit: save
  const saveEdit = () => {
    if (editingIdx === null) return;
    const allProjects = normalizeProjects(member.projects);
    const projectsWithTitle = [];
    const actualIndices = [];
    allProjects.forEach((p, i) => {
      if (p.title) {
        projectsWithTitle.push(p);
        actualIndices.push(i);
      }
    });
    const actualIdx = actualIndices[editingIdx];
    if (actualIdx === undefined) return;

    const newProjects = [...allProjects];
    const trimmed = editingValue.trim();

    if (trimmed === '') {
      // Delete project if empty (but not completed ones)
      if (newProjects[actualIdx].completed) {
        setEditingIdx(null);
        return;
      }
      newProjects.splice(actualIdx, 1);
    } else {
      newProjects[actualIdx] = { ...newProjects[actualIdx], title: trimmed };
    }

    const completedTitles = newProjects
      .filter(p => p.completed && p.title)
      .map(p => p.title)
      .join(', ');

    if (onUpdate) {
      onUpdate(member.id, {
        projects: newProjects,
        review: { ...(member.review || {}), completed: completedTitles }
      });
    }
    setEditingIdx(null);
  };

  // Add new project
  const addProject = () => {
    const trimmed = newProjectTitle.trim();
    if (!trimmed) {
      setAddingProject(false);
      return;
    }
    const allProjects = normalizeProjects(member.projects);
    const newProjects = [...allProjects, { title: trimmed, completed: false }];

    if (onUpdate) {
      onUpdate(member.id, { projects: newProjects });
    }
    setNewProjectTitle('');
    setAddingProject(false);
  };

  const thumbnail = (photo, title) => (
    <img
      src={photo.imageUrl}
      alt={`완성한 ${title}`}
      className="w-9 h-9 object-cover border-[3px] border-white shadow rotate-3 flex-shrink-0"
    />
  );

  const inlineInput = 'flex-1 min-w-0 field';

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: Math.min(index, 10) * 0.03 }}
        className={isOwnCard
          ? 'relative mt-2 bg-paper-kraft border border-[#EAD3BF] shadow-[1px_4px_9px_rgba(120,80,60,0.12)]'
          : 'bg-paper border border-[#E3CBB8] rounded-[3px] shadow-[1px_3px_6px_rgba(120,80,60,0.1)]'}
      >
        {isOwnCard && <Tape />}

        {/* Collapsed header - always visible */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          className={`w-full flex items-center justify-between gap-3 text-left ${isOwnCard ? 'px-4 pt-6 pb-2' : 'px-4 py-3 min-h-[92px]'}`}
        >
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 mb-1.5">
              <h3 className={`font-jua break-words min-w-0 ${isOwnCard ? 'text-[22px]' : 'text-[19px]'}`}>
                {isOwnCard ? `${member.name}의 뜨개 노트` : member.name}
              </h3>
              <span className="text-sm text-ink-soft whitespace-nowrap">
                {badge.label}{totalCount > 0 && ` · ${completedCount}/${totalCount}`}
              </span>
            </div>
            {totalCount > 0
              ? <StitchCells done={completedCount} total={totalCount} />
              : <span className="text-sm text-ink-soft">아직 작품이 없어요</span>}
          </div>
          <Doodle src={doodleAt(index)} className={isOwnCard ? 'w-[72px] h-[72px]' : 'w-14 h-14'} />
          <motion.span aria-hidden="true" animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }} className="text-ink-soft flex-shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.span>
        </button>

        {/* Expanded content */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3">
                {projects.length > 0 ? (
                  <ul>
                    {projects.map((project, idx) => {
                      const projectPhoto = getPhotoForProject(project.title);
                      const isEditingThis = editingIdx === idx;

                      return (
                        <li key={idx} className={`flex items-center gap-3 border-b border-line-soft ${isOwnCard ? 'min-h-[52px] py-1' : 'min-h-[42px] py-1.5'}`}>
                          {isOwnCard ? (
                            <>
                              <YarnCheckbox
                                checked={project.completed}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleProjectToggle(idx);
                                }}
                                label={`${project.title} 완성`}
                              />
                              {isEditingThis ? (
                                <input
                                  ref={editInputRef}
                                  value={editingValue}
                                  aria-label="작품 이름 수정"
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  onBlur={saveEdit}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveEdit();
                                    if (e.key === 'Escape') setEditingIdx(null);
                                  }}
                                  className={inlineInput}
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startEditing(idx)}
                                  title="눌러서 이름 수정"
                                  className="flex-1 min-w-0 min-h-[44px] text-left font-jua text-[17px] break-words cursor-text hover:text-rose-ink"
                                >
                                  {project.title}
                                </button>
                              )}
                              {project.completed && projectPhoto && thumbnail(projectPhoto, project.title)}
                              {project.completed && !projectPhoto && (
                                <button
                                  onClick={() => {
                                    setSelectedProjectForPhoto(project);
                                    setShowPhotoUploadModal(true);
                                  }}
                                  className="min-h-[44px] text-[13px] font-medium text-rose-ink hover:underline underline-offset-4 flex-shrink-0"
                                >
                                  사진 올리기
                                </button>
                              )}
                            </>
                          ) : (
                            <>
                              <span className={`w-4 h-4 flex-shrink-0 rounded-full border-[1.5px] ${project.completed ? 'bg-rose border-rose-ink' : 'border-line-strong'}`} role="img" aria-label={project.completed ? '완성' : '진행 전'} />
                              <span className={`flex-1 min-w-0 break-words text-[15px] ${project.completed ? 'font-semibold' : ''}`}>{project.title}</span>
                              {project.completed && projectPhoto && thumbnail(projectPhoto, project.title)}
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-soft py-2">아직 등록된 작품이 없습니다</p>
                )}

                {/* Add project (own card only) */}
                {isOwnCard && (addingProject ? (
                  <div className="flex pt-2.5">
                    <input
                      ref={addInputRef}
                      value={newProjectTitle}
                      aria-label="새 작품 이름"
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      onBlur={addProject}
                      onKeyDown={(e) => {
                        // blur에서 한 번만 저장되도록 Enter는 입력을 끝내기만 함
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
                        if (e.key === 'Escape') { setAddingProject(false); setNewProjectTitle(''); }
                      }}
                      placeholder="작품 이름 입력..."
                      className={inlineInput}
                    />
                  </div>
                ) : (
                  <button onClick={() => setAddingProject(true)} className="w-full min-h-[48px] font-jua text-[17px] text-rose-ink hover:underline underline-offset-4">
                    + 작품 추가
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Photo upload modal */}
      <AnimatePresence>
        {showPhotoUploadModal && (
          <PhotoUploadModal
            member={member}
            completedProjects={normalizeProjects(member.projects).filter(p => p.completed && p.title).filter(project => !photos.some(photo => photo.authorId === member.id && photo.projectTitle === project.title))}
            selectedProject={selectedProjectForPhoto}
            onClose={() => { setShowPhotoUploadModal(false); setSelectedProjectForPhoto(null); }}
            onSelectProject={setSelectedProjectForPhoto}
            onUploadPhoto={onUploadPhoto}
          />
        )}
      </AnimatePresence>

      {/* Upload prompt toast */}
      <AnimatePresence>
        {showUploadPrompt && justCompletedProject && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-40 w-[92%] max-w-md bg-paper-kraft border-2 border-cocoa rounded-md shadow-2xl p-5"
          >
            <Tape />
            <div className="flex items-center gap-4 mb-4">
              <Doodle src={doodles.buttons} className="w-14 h-14" />
              <div className="min-w-0">
                <h3 className="font-jua text-xl">완성 축하해요!</h3>
                <p className="text-[15px] break-words">"{justCompletedProject.title}" 사진을 올릴까요?</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => {
                  setShowUploadPrompt(false);
                  setSelectedProjectForPhoto(justCompletedProject);
                  setShowPhotoUploadModal(true);
                }}
                className="btn-note flex-1"
              >
                지금 올리기
              </button>
              <button onClick={() => { setShowUploadPrompt(false); setJustCompletedProject(null); }} className="btn-plain">
                나중에
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Photo upload modal (kept from original)
const PhotoUploadModal = ({ member, completedProjects, selectedProject, onClose, onSelectProject, onUploadPhoto }) => {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [yarn, setYarn] = useState('');
  const [pattern, setPattern] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!photoFile || !selectedProject || !onUploadPhoto) return;
    setUploading(true);
    try {
      await onUploadPhoto(photoFile, {
        authorId: member.id,
        authorName: member.name,
        projectTitle: selectedProject.title,
        caption: caption || '',
        yarn: yarn || '',
        pattern: pattern || '',
        date: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
        tags: ['완성작']
      });
      alert('사진이 갤러리에 업로드되었습니다!');
      onClose();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('업로드에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <NoteModal title="완성작 기록하기" onClose={onClose}>
      {!selectedProject && (
        <div>
          <p className="field-label">어떤 작품을 기록하시겠어요?</p>
          <div className="space-y-2">
            {completedProjects.map((project, idx) => (
              <button key={idx} onClick={() => onSelectProject(project)} className="w-full min-h-[52px] px-4 py-2 bg-paper border border-[#E3CBB8] rounded text-left font-jua text-[17px] hover:bg-rose-pale">
                {project.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedProject && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-jua text-lg min-w-0 break-words">{selectedProject.title}</p>
            {completedProjects.length > 1 && (
              <button onClick={() => onSelectProject(null)} className="min-h-[44px] text-sm text-rose-ink underline underline-offset-4 flex-shrink-0">변경</button>
            )}
          </div>
          <PhotoPicker preview={photoPreview} onChange={handleFileChange} onClear={() => { setPhotoFile(null); setPhotoPreview(null); }} doodle={doodles.mittens} />
          <label className="block"><span className="field-label">사용한 실</span>
            <input type="text" value={yarn} onChange={(e) => setYarn(e.target.value)} placeholder="예: 람스울 울실, 로완 코튼" className="field" />
          </label>
          <label className="block"><span className="field-label">도안</span>
            <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="예: 자체제작" className="field" />
          </label>
          <label className="block"><span className="field-label">소감</span>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="이 작품에 대한 소감을 남겨보세요" className="field resize-none" rows={3} />
          </label>
          <button onClick={handleUpload} disabled={!photoFile || uploading} className="btn-note w-full min-h-[52px] text-lg">
            {uploading ? '업로드 중...' : '기록 완료하기'}
          </button>
        </div>
      )}
    </NoteModal>
  );
};

export default MemberCard;
