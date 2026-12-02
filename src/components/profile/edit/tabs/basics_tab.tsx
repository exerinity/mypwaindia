import { utility_classes } from '../../../../styles/utils.stylex.js';
import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import { form_classes } from '../../../../styles/forms.stylex.js';
import { stat_classes } from '../../../../styles/stats.stylex.js';
import { FloatingTextarea } from '../../../ui/floating_input.tsx';
import type { ProfileDraft } from '../use_profile_draft.ts';

export function BasicsTab({ draft }: { draft: ProfileDraft }) {
  const disabled = draft.locked || draft.busy;

  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-basics-heading">
      <h3 id="profile-edit-basics-heading" className={profile_classes.edit_section_heading}>
        The basics
      </h3>
      <p className={profile_classes.edit_section_lead}>
        Your public bio, balance, and visibility
      </p>
      <div className={profile_classes.edit_field_stack}>
        <div>
          <FloatingTextarea
            id="profile_bio"
            label="Bio"
            disabled={disabled}
            maxLength={500}
            value={draft.bio}
            onChange={(event) => draft.set_bio(event.target.value)}
          />
          <div className={`${stat_classes.sub} mt-1 ${utility_classes.mt_1}`}>{draft.bio.length}/500</div>
        </div>
        <div>
          <span id="profile_visibility_label" className={profile_classes.edit_field_label}>
            Visibility
          </span>
          <nav
            className={`${profile_classes.discover_tabs} ${profile_classes.edit_visibility_tabs}`}
            aria-labelledby="profile_visibility_label"
          >
            {(['public', 'private'] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={draft.visibility === value ? profile_classes.discover_tab_active : profile_classes.discover_tab}
                aria-pressed={draft.visibility === value}
                disabled={disabled}
                onClick={() => draft.set_visibility(value)}
              >
                {value === 'public' ? 'Public' : 'Private'}
              </button>
            ))}
          </nav>
        </div>
        <div className={profile_classes.edit_toggle_row}>
          <span className={profile_classes.edit_toggle_label}>Show balance on profile</span>
          <label className={`toggle-switch ${form_classes.toggle_switch}`}>
            <input
              type="checkbox"
              disabled={disabled}
              checked={draft.balance_visible}
              onChange={(event) => draft.set_balance_visible(event.target.checked)}
              aria-label="Show my balance on my profile"
            />
            <span className={`toggle-track ${form_classes.toggle_track}`} />
          </label>
        </div>
      </div>
    </section>
  );
}