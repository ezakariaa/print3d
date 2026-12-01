import { useEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import { COMPANY } from '../config/company';
import { GA_MEASUREMENT_ID, getConsent, setConsent, type Consent } from '../utils/consent';

/** What the site stores in the browser, and the visitor's current choice. */
export function Cookies() {
  const [consent, setLocalConsent] = useState<Consent | null>(() => getConsent());

  useEffect(() => {
    document.title = 'Cookies — PrintMa3D';
  }, []);

  const choose = (value: Consent) => {
    setConsent(value);
    setLocalConsent(value);
  };

  return (
    <Container className="page-hero pb-5 cookies-page">
      <span className="ways-kicker">Vie privée</span>
      <h1>Cookies et données du navigateur</h1>
      <p className="section-lead">Ce que PrintMa3D enregistre dans votre navigateur, et pourquoi.</p>

      <section className="cookies-card">
        <h2 className="h5">Votre choix</h2>
        <p className="mb-3">
          {consent === 'accepted' && 'Vous avez accepté la mesure d’audience.'}
          {consent === 'refused' && 'Vous avez refusé la mesure d’audience.'}
          {consent === null && 'Vous n’avez pas encore fait de choix.'}
        </p>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={() => choose('refused')} disabled={consent === 'refused'}>
            Refuser
          </button>
          <button type="button" className="btn btn-brand" onClick={() => choose('accepted')} disabled={consent === 'accepted'}>
            Tout accepter
          </button>
        </div>
      </section>

      <section className="cookies-card">
        <h2 className="h5">Nécessaires au fonctionnement</h2>
        <p className="mb-2">Toujours actifs : sans eux, le site ne peut pas fonctionner correctement.</p>
        <ul className="mb-0">
          <li><strong>Connexion</strong> : garde votre session ouverte sur l’Espace Client (Firebase Authentication).</li>
          <li><strong>Panier et favoris</strong> : retrouvent vos articles d’une page à l’autre.</li>
          <li><strong>Préférences</strong> : thème clair ou sombre, et votre choix sur les cookies.</li>
        </ul>
      </section>

      <section className="cookies-card">
        <h2 className="h5">Mesure d’audience</h2>
        <p className="mb-0">
          {GA_MEASUREMENT_ID
            ? 'Uniquement si vous acceptez : Google Analytics compte les visites et les pages vues, avec une adresse IP anonymisée. Ces statistiques nous aident à améliorer la boutique ; elles ne servent pas à la publicité.'
            : 'Uniquement si vous acceptez : des statistiques anonymes de visites, pour améliorer la boutique. Aucune donnée n’est utilisée pour la publicité.'}
        </p>
      </section>

      <p className="text-secondary small mt-4 mb-0">
        Une question sur vos données ? Écrivez-nous à <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
      </p>
    </Container>
  );
}
