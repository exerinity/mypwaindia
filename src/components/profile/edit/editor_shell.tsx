import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { utility_classes } from '../../../styles/utils.stylex.js';
import { profile_classes } from '../../../styles/profiles.stylex.js';
import { alert_classes } from '../../../styles/alerts.stylex.js';
import { button_classes } from '../../../styles/buttons.stylex.js';
import type { Profile } from '../../../api/profile.js';
import type { AuthOpts } from '../../../api/client.js';
import { profile_path } from '../../../utils/profiles.ts';
import { ErrorBox } from '../../ui/status.tsx';
import { PreviewHero } from './preview_hero.tsx';
import { use_profile_draft, type ProfileEditTab } from './use_profile_draft.ts';
import { BasicsTab } from './tabs/basics_tab.tsx';
import { AboutTab } from './tabs/about_tab.tsx';
import { StatusTab } from './tabs/status_tab.tsx';
import { LinksTab } from './tabs/links_tab.tsx';
import { LayoutTab } from './tabs/layout_tab.tsx';
import { UpdatesTab } from './tabs/updates_tab.tsx';

const TABS: { id: ProfileEditTab; label: string }[] = [
  { id: 'basics', label: 'Basics' },
  { id: 'about', label: 'About' },
  { id: 'status', label: 'Status' },
  { id: 'links', label: 'Links' },
  { id: 'layout', label: 'Layout' },
  { id: 'updates', label: 'Updates' },
];

export function EditorShell({
  profile,
  auth,
  username,
  on_save,
}: {
  profile: Profile;
  auth: AuthOpts;
  username: string;
  on_save: () => void;
}) {
  const draft = use_profile_draft(profile, auth, on_save);
  const [tab, set_tab] = useState<ProfileEditTab>('basics');
  const tablist_id = useId();

  const panel_id = `profile-edit-panel-${tab}`;
  const tab_id = `profile-edit-tab-${tab}`;

  return (
  <>
    <header className={profile_classes.edit_header}>
      <h1 className={profile_classes.edit_header_heading}>My profile</h1>
      <div className={profile_classes.edit_header_actions}>
        <Link className="btn secondary compact" to={profile_path(username)}>
          View profile
        </Link>
      </div>
    </header>

    {draft.locked && (
      <div className={`alert alert-warning mb-2 ${alert_classes.warning} ${utility_classes.mb_2}`}>
        Staff have locked your profile. It is private and read-only.
      </div>
    )}

    <PreviewHero profile={draft.preview_profile} username={username} locked={draft.locked} />

    <nav
      id={tablist_id}
      className={`${profile_classes.discover_tabs} ${profile_classes.edit_tabs_wrap}`}
      aria-label="Profile editor"
      role="tablist"
    >
      {TABS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          id={`profile-edit-tab-${item.id}`}
          className={tab === item.id ? profile_classes.discover_tab_active : profile_classes.discover_tab}
          aria-selected={tab === item.id}
          aria-controls={`profile-edit-panel-${item.id}`}
          aria-current={tab === item.id ? 'page' : undefined}
          onClick={() => set_tab(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>

    <div className={profile_classes.edit_panel}>
      <ErrorBox error={draft.error} />

      {tab === 'updates' ? (
        <div role="tabpanel" id={panel_id} aria-labelledby={tab_id}>
          <UpdatesTab username={username} auth={auth} locked={draft.locked} />
        </div>
      ) : (
        <form onSubmit={draft.save}>
          <div role="tabpanel" id={panel_id} aria-labelledby={tab_id}>
            {tab === 'basics' && <BasicsTab draft={draft} />}
            {tab === 'about' && <AboutTab draft={draft} />}
            {tab === 'status' && <StatusTab draft={draft} profile={profile} />}
            {tab === 'links' && <LinksTab draft={draft} />}
            {tab === 'layout' && <LayoutTab draft={draft} />}
          </div>
          <div className={profile_classes.edit_sticky_bar}>
            <span className={`muted ${utility_classes.muted}`} style={{ fontSize: '0.85rem' }}>
              {draft.dirty ? 'Careful! You have unsaved changes!' : 'No changes'}
            </span>
            <div className={`btn-row ${button_classes.row} ${utility_classes.row}`}>
              <button
                type="button"
                className="secondary"
                disabled={!draft.dirty || draft.locked || draft.busy}
                onClick={draft.reset_draft}
              >
                Discard
              </button>
              <button type="submit" disabled={draft.locked || draft.busy || !draft.dirty}>
                {draft.busy ? 'Saving...' : 'Save profile'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  </>
  );
}