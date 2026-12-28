import { motion } from 'framer-motion';

// 손으로 그린 동그라미 체크박스
const YarnCheckbox = ({ checked, onChange, label }) => {
  return (
    <label className="relative flex-shrink-0 w-11 h-11 -mx-2 flex items-center justify-center cursor-pointer rounded-full hover:bg-rose-pale focus-within:outline focus-within:outline-2 focus-within:outline-rose-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="sr-only"
      />
      <motion.svg
        aria-hidden="true"
        width="28"
        height="28"
        viewBox="0 0 26 26"
        whileTap={{ scale: 0.85 }}
        animate={{ scale: checked ? [1, 1.2, 1] : 1 }}
        transition={{ duration: 0.35 }}
      >
        <path d="M13 3.2c6-.6 10 4 9.700 9.800S18.600 23 12.600 22.700 3 18 3.300 12.600 7.500 3.800 14.500 3.500" fill="none" stroke="#6D4C41" strokeWidth="1.7" strokeLinecap="round" />
        {checked && (
          <motion.path
            d="M7.500 13.500l4 4.500L22 5.500"
            fill="none"
            stroke="#D9656B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.25 }}
          />
        )}
      </motion.svg>
    </label>
  );
};

export default YarnCheckbox;
