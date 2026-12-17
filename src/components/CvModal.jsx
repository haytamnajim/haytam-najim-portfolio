import React, { useEffect } from 'react';

export default function CvModal({ isOpen, t, formation, stack, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="modal-backdrop cv-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        className="glass-card cv-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t.modalAria}
      >
        <div className="cv-toolbar">
          <span className="flagship-badge">{t.title}</span>
          <div className="cv-toolbar-actions">
            <button type="button" className="btn btn-crimson btn-sm" onClick={handlePrint}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>{t.printBtn}</span>
            </button>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label={t.closeBtn}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div id="cv-printable-sheet" className="cv-sheet">
          <header className="cv-sheet-header">
            <div>
              <h2 className="cv-name">HAITAM NAJIM</h2>
              <div className="cv-role">{t.role}</div>
              <div className="cv-location">{t.location}</div>
            </div>
            <div className="cv-contacts">
              <span>haytamnajim07@gmail.com</span>
              <span>+212 709 048 305</span>
              <span>github.com/haytamnajim</span>
              <span>linkedin.com/in/haytamnajim</span>
              <span>haitam-najim.me</span>
            </div>
          </header>

          <div className="cv-section">
            <h3 className="cv-section-title">{t.summaryTitle}</h3>
            <p className="cv-summary">{t.summary}</p>
          </div>

          <div className="cv-section">
            <h3 className="cv-section-title">{t.expTitle}</h3>
            <div className="cv-exp-list">
              {t.experiences.map((exp) => (
                <div key={exp.role} className="cv-exp-item">
                  <div className="cv-exp-top">
                    <strong>{exp.role}</strong>
                    <span className="cv-period">{exp.period}</span>
                  </div>
                  <div className="cv-company">{exp.company}</div>
                  <p className="cv-detail">{exp.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="cv-two-col">
            <div className="cv-section">
              <h3 className="cv-section-title">{t.eduTitle}</h3>
              <ul className="cv-list">
                {formation.education.map((ed) => (
                  <li key={ed.num}>
                    <strong>{ed.title}</strong>
                    <span>{ed.desc}</span>
                  </li>
                ))}
                {formation.certifications.map((cert) => (
                  <li key={cert.num}>
                    <strong>{cert.num} — {cert.title}</strong>
                    <span>{cert.desc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cv-section">
              <h3 className="cv-section-title">{t.skillsTitle}</h3>
              <div className="cv-skills-list">
                {stack.groups.map((grp) => (
                  <div key={grp.title} className="cv-skill-group">
                    <strong>{grp.title}</strong>
                    <p>{grp.items.join(' · ')}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
