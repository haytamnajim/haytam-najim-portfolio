import React, { useEffect } from 'react';

export default function ProjectModal({ project, t, onClose, onDiscuss }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        className="glass-card project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        <div className="project-modal-header">
          <div className="project-modal-badges">
            <span className="flagship-badge">{project.chip || project.badge}</span>
            {project.id && <span className="bento-id">#{project.id}</span>}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.closeAria}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <h3 id="project-modal-title" className="project-modal-title">{project.title}</h3>
        {project.period && <div className="project-modal-period">{project.period}</div>}
        <p className="project-modal-desc">{project.desc}</p>

        {project.architecture && (
          <div className="project-modal-block">
            <div className="project-modal-label">{t.architecture}</div>
            <p className="project-modal-text">{project.architecture}</p>
          </div>
        )}

        {project.highlights && project.highlights.length > 0 && (
          <div className="project-modal-block">
            <div className="project-modal-label">{t.highlights}</div>
            <ul className="spec-list">
              {project.highlights.map((item) => (
                <li key={item} className="spec-item">{item}</li>
              ))}
            </ul>
          </div>
        )}

        {project.impact && (
          <div className="project-modal-block project-modal-impact">
            <div className="project-modal-label">{t.impact}</div>
            <p className="project-modal-text">{project.impact}</p>
          </div>
        )}

        {project.tags && project.tags.length > 0 && (
          <div className="project-modal-block">
            <div className="project-modal-label">{t.stack}</div>
            <div className="tech-tags-group">
              {project.tags.map((tag) => (
                <span key={tag} className="tech-tag">{tag}</span>
              ))}
            </div>
          </div>
        )}

        <div className="project-modal-actions">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-glass"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>{t.liveBtn}</span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-glass"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
              <span>{t.githubBtn}</span>
            </a>
          )}
          <button
            type="button"
            className="btn btn-crimson"
            onClick={() => onDiscuss(project)}
          >
            <span>{t.discussBtn}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
