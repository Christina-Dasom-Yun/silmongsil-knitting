import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

// 뜨개 노트 디자인에서 함께 쓰는 작은 부품들

export const Tape = ({ width = 92, rotate = -2 }) => (
  <span
    aria-hidden="true"
    className="tape"
    style={{ width, marginLeft: -width / 2, transform: `rotate(${rotate}deg)` }}
  />
);

export const Doodle = ({ src, className = '' }) => (
  <img src={src} alt="" draggable={false} className={`object-contain flex-shrink-0 ${className}`} />
);

export const CloseIcon = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// 달력에서 달을 넘기는 버튼
export const MonthButton = ({ onClick, label, d }) => (
  <button onClick={onClick} aria-label={label} className="w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-rose-pale">
    <svg aria-hidden="true" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d={d} /></svg>
  </button>
);

// 도안 칸을 채우는 진행률
export const StitchCells = ({ done, total }) => (
  <div role="img" aria-label={`${total}개 중 ${done}개 완성`} className="flex flex-wrap pl-px pt-px">
    {Array.from({ length: total }, (_, i) => (
      <span
        key={i}
        className={`w-[22px] h-[22px] -ml-px -mt-px border border-[#C9A795] flex items-center justify-center ${i < done ? 'bg-rose' : 'bg-paper'}`}
      >
        {i < done && (
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
            <path d="M2 2.5L6 9.500L10 2.500" fill="none" stroke="#8A3B43" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    ))}
  </div>
);

// 마스킹테이프로 붙인 메모지 모양 창
export const NoteModal = ({ title, onClose, children, maxWidth = 'max-w-md', titleExtra }) => createPortal(
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.18 }}
    onClick={onClose}
    className="fixed inset-0 z-50 bg-cocoa/60 flex items-center justify-center px-3 py-6"
  >
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ y: 16 }}
      animate={{ y: 0 }}
      exit={{ y: 16 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => e.stopPropagation()}
      className={`relative w-full ${maxWidth} note-grid rounded-md shadow-2xl text-ink`}
    >
      <Tape width={110} />
      <div className="max-h-[calc(100dvh-3rem)] overflow-y-auto px-5 md:px-7 pt-6 pb-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-jua text-2xl leading-snug min-w-0 break-words">{title}</h3>
          <div className="flex items-center flex-shrink-0 -mr-2.5">
            {titleExtra}
            {onClose && (
              <button type="button" onClick={onClose} aria-label="닫기" className="w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-rose-pale">
                <CloseIcon />
              </button>
            )}
          </div>
        </div>
        {children}
      </div>
    </motion.div>
  </motion.div>,
  document.body
);

// 사진 고르는 칸
export const PhotoPicker = ({ preview, onChange, onClear, doodle }) => (
  preview ? (
    <div className="relative bg-white p-2.5 shadow-md">
      <img src={preview} alt="올릴 사진 미리보기" className="w-full h-64 object-cover" />
      <button type="button" onClick={onClear} aria-label="사진 빼기" className="absolute top-4 right-4 w-11 h-11 inline-flex items-center justify-center rounded-full bg-paper text-rose-ink shadow">
        <CloseIcon />
      </button>
    </div>
  ) : (
    <label className="flex flex-col items-center justify-center gap-2.5 w-full h-44 bg-paper border-2 border-dashed border-[#C99A8F] rounded-md cursor-pointer hover:bg-paper-kraft transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-rose-ink">
      <Doodle src={doodle} className="w-20 h-20" />
      <span className="font-jua text-[17px]">사진을 선택해주세요</span>
      <input type="file" accept="image/*" onChange={onChange} className="sr-only" />
    </label>
  )
);
