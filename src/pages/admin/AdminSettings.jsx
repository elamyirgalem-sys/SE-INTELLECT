import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, HandCoins, Layers, Settings, ShieldCheck } from 'lucide-react';
import { usePageTitle } from '../../lib/hooks.js';
import { AdminHead } from './AdminUi.jsx';
import PlatformTab from './settings/PlatformTab.jsx';
import AdminsTab from './settings/AdminsTab.jsx';
import TaxonomyTab from './settings/TaxonomyTab.jsx';
import SubjectsTab from './settings/SubjectsTab.jsx';
import DonationsTab from './settings/DonationsTab.jsx';

const TABS = [
  { id: 'platform', label: 'Platform', icon: Settings },
  { id: 'admins', label: 'Administrators', icon: ShieldCheck },
  { id: 'taxonomy', label: 'Curricula & categories', icon: Layers },
  { id: 'subjects', label: 'Subjects & topics', icon: BookOpen },
  { id: 'donations', label: 'Donations', icon: HandCoins },
];

export default function AdminSettings() {
  usePageTitle('Admin Settings');
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const [tab, setTab] = useState(TABS.some((t) => t.id === requested) ? requested : 'platform');

  const selectTab = (id) => {
    setTab(id);
    setParams(id === 'platform' ? {} : { tab: id }, { replace: true });
  };

  return (
    <div className="admin-page">
      <AdminHead title="Admin Settings" subtitle="Control how the platform behaves, who can administer it, and how curricula, subjects and topics are organised." />

      <div className="tabs admin-tabs" role="tablist" aria-label="Settings sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`tab${tab === t.id ? ' active' : ''}`} onClick={() => selectTab(t.id)}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <div className="admin-tab-body" role="tabpanel">
        {tab === 'platform' && <PlatformTab />}
        {tab === 'admins' && <AdminsTab />}
        {tab === 'taxonomy' && <TaxonomyTab />}
        {tab === 'subjects' && <SubjectsTab />}
        {tab === 'donations' && <DonationsTab />}
      </div>
    </div>
  );
}
