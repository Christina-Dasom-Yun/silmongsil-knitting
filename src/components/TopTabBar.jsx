const TABS = [
  { id: 'plans', label: '뜨케줄', color: 'bg-[#F8C9C8]' },
  { id: 'hamtteu', label: '함뜨', color: 'bg-[#EAD3B5]' },
  { id: 'meetings', label: '일정', color: 'bg-[#C9DDE8]' },
  { id: 'gallery', label: '갤러리', color: 'bg-[#D5E0CB]' },
];

// 노트에 붙은 색인 탭
const TopTabBar = ({ activeTab, onTabChange }) => {
  const handleTabClick = (tabId) => {
    onTabChange(tabId);
    localStorage.setItem('silmongsil_active_tab', tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="note-grid">
      <div className="max-w-[1208px] mx-auto px-2 md:px-6">
        <nav className="flex items-end gap-1.5 md:gap-2 px-2 md:px-[18px] pt-2 border-b-[1.5px] border-line">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex-1 md:flex-none md:w-[170px] font-jua text-[17px] md:text-[19px] rounded-t-xl transition-colors ${
                  active
                    ? 'h-[52px] bg-paper border-[1.5px] border-b-0 border-line -mb-[1.5px]'
                    : `h-[46px] ${tab.color} hover:brightness-95`
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default TopTabBar;
