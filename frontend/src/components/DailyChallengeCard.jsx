export default function DailyChallengeCard({ daily }) {
  if (!daily) return <p className="empty-state">Couldn't load today's challenge.</p>;
  const { question, link } = daily;

  const diffClass = question.difficulty?.toLowerCase();

  return (
    <a
      className="daily-card"
      href={`https://leetcode.com${link}`}
      target="_blank"
      rel="noreferrer"
    >
      <div className="daily-label">Today's Challenge</div>
      <div className="daily-title">{question.title}</div>
      <div className="daily-meta">
        <span className={`diff-badge ${diffClass}`}>{question.difficulty}</span>
        <span className="ac-rate">{question.acRate?.toFixed(1)}% acceptance</span>
      </div>
    </a>
  );
}
