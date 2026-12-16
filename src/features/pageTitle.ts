import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TITLES: Record<string, string> = {
  managers: 'Managers', standings: 'Standings', champions: 'Champions', headlines: 'Headlines', draft: 'Draft',
  records: 'Records', rivalries: 'Rivalries', questionnaires: 'Questionnaires', petitions: 'Petitions', medals: 'Medals',
  constitution: 'Constitution', 'trophy-room': 'Trophy Room', history: 'History', 'my-team': 'My Team', cap: 'Cap',
  legal: 'Legal', terms: 'Terms', privacy: 'Privacy', login: 'Log in', signup: 'Sign up', admin: 'Commissioner',
};

/** Names the browser tab after the section being viewed and points the canonical link at this page. */
export function usePageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const first = pathname.split('/')[1] ?? '';
    const name = first ? TITLES[first] ?? 'Page not found' : '';
    document.title = name ? `${name} · CCFL` : 'CCFL · Couch Coaching Football League';
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.head.appendChild(document.createElement('link'));
      link.rel = 'canonical';
    }
    link.href = `https://ccfl.football${pathname}`;
  }, [pathname]);
}
