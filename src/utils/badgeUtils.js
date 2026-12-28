// 완성작 개수 계산
export const getCompletedCount = (member) => {
  // projects 배열에서 completed된 항목 개수 세기
  if (member.projects && Array.isArray(member.projects)) {
    // 객체 배열 형식인 경우
    if (typeof member.projects[0] === 'object' && member.projects[0] !== null) {
      return member.projects.filter(p => p.completed && p.title).length;
    }
  }

  // 레거시: review.completed 필드에서 개수 추출 (하위 호환성)
  const completedText = member.review?.completed || '';
  const match = completedText.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
};
