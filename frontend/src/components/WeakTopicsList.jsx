export default function WeakTopicsList({ analysis }) {
  if (!analysis) return null;
  const { weak, unexplored } = analysis;

  return (
    <div className="weak-topics">
      {unexplored.length > 0 && (
        <div className="weak-group">
          <h4>Unexplored</h4>
          <div className="tag-pills">
            {unexplored.slice(0, 10).map((t) => (
              <span key={t.tagSlug} className="tag-pill unexplored">
                {t.tagName}
              </span>
            ))}
          </div>
        </div>
      )}
      {weak.length > 0 && (
        <div className="weak-group">
          <h4>Needs work</h4>
          <div className="tag-pills">
            {weak.slice(0, 10).map((t) => (
              <span key={t.tagSlug} className="tag-pill weak">
                {t.tagName} <span className="pill-count">{t.problemsSolved}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      {weak.length === 0 && unexplored.length === 0 && (
        <p className="empty-state">Solve a few more problems to unlock weak-topic analysis.</p>
      )}
    </div>
  );
}
