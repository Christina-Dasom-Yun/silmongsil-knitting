// 연간 함뜨 계획. 달력 막대에는 표시하지 않고 '이 달의 함뜨' 목록에만 보여줌
const HAMTTEU_PLANS = [
  { year: 2027, months: [1, 2], title: 'v-neck & 무늬', color: 'pink' },
  { year: 2027, months: [3, 4], title: '노팅힐 & 모비 & 다그마르', color: 'blue' },
  { year: 2027, months: [5, 6], title: '섀넌 & 캐슈넛', color: 'yellow' },
  { year: 2027, months: [7, 8], title: '코바늘 & 무메', color: 'green' },
  { year: 2027, months: [9, 10], title: '배색단독', color: 'teal' },
  { year: 2027, months: [11, 12], title: '후드 & 연말', color: 'coral' },
];

export const getPlanForMonth = (date) =>
  HAMTTEU_PLANS.find(p => p.year === date.getFullYear() && p.months.includes(date.getMonth() + 1));
