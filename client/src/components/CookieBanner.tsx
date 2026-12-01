import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsent, onConsentOpen, setConsent, type Consent } from '../utils/consent';

/** Asks once for the cookie choice; "Gérer les cookies" in the footer opens it again. */
export function CookieBanner() {
  const [open, setOpen] = useState(() => getConsent() === null);

  useEffect(() => onConsentOpen(() => setOpen(true)), []);

  if (!open) return null;

  const choose = (consent: Consent) => {
    setConsent(consent);
    setOpen(false);
  };

  return (
    <div className="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-banner-title" aria-describedby="cookie-banner-text">
      <span className="cookie-banner-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5Z" />
          <path d="M8.5 9.5h.01M15.5 15.5h.01M10 15h.01M13 11h.01" />
        </svg>
      </span>
      <div className="cookie-banner-body">
        <p className="cookie-banner-title" id="cookie-banner-title">Nous utilisons des cookies</p>
        <p className="cookie-banner-text" id="cookie-banner-text">
          Certains sont nécessaires au site (connexion, panier). Avec votre accord, nous mesurons aussi l’audience
          de façon anonyme. <Link to="/cookies" onClick={() => setOpen(false)}>En savoir plus</Link>
        </p>
      </div>
      <div className="cookie-banner-actions">
        <button type="button" className="btn btn-outline-secondary" onClick={() => choose('refused')}>Refuser</button>
        <button type="button" className="btn btn-brand" onClick={() => choose('accepted')}>Tout accepter</button>
      </div>
      <button type="button" className="cookie-banner-close" aria-label="Fermer et refuser" onClick={() => choose('refused')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
