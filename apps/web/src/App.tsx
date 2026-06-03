import { useState } from 'react';
import type { Campaign } from './types';
import { CampaignsPage } from './pages/CampaignsPage';
import { CampaignDashboardPage } from './pages/CampaignDashboardPage';
import { PartyCharactersPage } from './pages/PartyCharactersPage';
import { WorldDatabasePage } from './pages/WorldDatabasePage';
import { DiceChecksPage } from './pages/DiceChecksPage';
import { LogsReviewPage } from './pages/LogsReviewPage';
import { RulesAiDraftsPage } from './pages/RulesAiDraftsPage';

type View =
  | { page: 'campaigns' }
  | { page: 'dashboard'; campaign: Campaign }
  | { page: 'characters'; campaign: Campaign }
  | { page: 'world'; campaign: Campaign }
  | { page: 'dice'; campaign: Campaign }
  | { page: 'logs'; campaign: Campaign }
  | { page: 'rules-ai'; campaign: Campaign };

export function App() {
  const [view, setView] = useState<View>({ page: 'campaigns' });

  switch (view.page) {
    case 'campaigns':
      return <CampaignsPage onEnter={(c) => setView({ page: 'dashboard', campaign: c })} />;
    case 'dashboard':
      return (
        <CampaignDashboardPage
          campaign={view.campaign}
          onBack={() => setView({ page: 'campaigns' })}
          onNavigate={(p) => setView({ ...view, page: p })}
        />
      );
    case 'characters':
      return (
        <PartyCharactersPage
          campaign={view.campaign}
          onBack={() => setView({ page: 'dashboard', campaign: view.campaign })}
        />
      );
    case 'world':
      return (
        <WorldDatabasePage
          campaign={view.campaign}
          onBack={() => setView({ page: 'dashboard', campaign: view.campaign })}
        />
      );
    case 'dice':
      return (
        <DiceChecksPage
          campaign={view.campaign}
          onBack={() => setView({ page: 'dashboard', campaign: view.campaign })}
        />
      );
    case 'logs':
      return (
        <LogsReviewPage
          campaign={view.campaign}
          onBack={() => setView({ page: 'dashboard', campaign: view.campaign })}
        />
      );
    case 'rules-ai':
      return (
        <RulesAiDraftsPage
          campaign={view.campaign}
          onBack={() => setView({ page: 'dashboard', campaign: view.campaign })}
        />
      );
  }
}
