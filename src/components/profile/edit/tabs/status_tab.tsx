import { utility_classes } from '../../../../styles/utils.stylex.js';
import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import { button_classes } from '../../../../styles/buttons.stylex.js';
import { stat_classes } from '../../../../styles/stats.stylex.js';
import type { StatusExpiry } from '../../../../api/profile.js';
import type { Profile } from '../../../../api/profile.js';
import { FloatingInput } from '../../../ui/floating_input.tsx';
import type { ProfileDraft } from '../use_profile_draft.ts';

export function StatusTab({ draft, profile }: { draft: ProfileDraft; profile: Profile }) {
  const disabled = draft.locked || draft.busy;

  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-status-heading">
      <h3 id="profile-edit-status-heading" className={profile_classes.edit_section_heading}>
        Status
      </h3>
      <p className={profile_classes.edit_section_lead}>
        A short line of text that can expire (or not)
      </p>
      <div className={profile_classes.edit_field_stack}>
        <FloatingInput
          id="profile_status_emoji"
          label="Status emoji (optional)"
          disabled={disabled}
          value={draft.status_emoji}
          onChange={(event) => draft.set_status_emoji(event.target.value)}
        />
        <FloatingInput
          id="profile_status_text"
          label="Status text"
          disabled={disabled}
          maxLength={80}
          value={draft.status_text}
          onChange={(event) => draft.set_status_text(event.target.value)}
        />
        <div>
          <label htmlFor="profile_status_expiry" className={profile_classes.edit_field_label}>
            Clear status after...
          </label>
          <select
            id="profile_status_expiry"
            disabled={disabled}
            value={draft.status_expiry}
            onChange={(event) => {
              draft.set_status_expiry(event.target.value as StatusExpiry);
              draft.set_expiry_changed(true);
            }}
          >
            <option value="1h">1 hour</option>
            <option value="1d">1 day</option>
            <option value="1w">1 week</option>
            <option value="never">Never</option>
          </select>
        </div>
        {profile.status?.expires_at && (
          <p className={stat_classes.sub}>
            Current status clears {new Date(profile.status.expires_at).toLocaleString()}
          </p>
        )}
        <div className={`btn-row ${button_classes.row} ${utility_classes.row}`}>
          <button type="button" className="secondary ghost compact" disabled={disabled} onClick={draft.clear_status}>
            Clear status
          </button>
        </div>
      </div>
    </section>
  );
}