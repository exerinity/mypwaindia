import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import { profile_accents, pride_flags, avatar_accessories } from '../../../../api/profile.js';
import type { PrideFlag, ProfileAccent } from '../../../../api/profile.js';
import { FloatingInput } from '../../../ui/floating_input.tsx';
import { PrideFlagTag } from '../../../data/team_member_card.tsx';
import countries from '../../../../data/countries.json';
import { section_title } from '../../../../utils/profiles.ts';
import type { ProfileDraft } from '../use_profile_draft.ts';
import { darken } from '../../../../utils/colors.js';

const accent_colors: Record<Exclude<ProfileAccent, 'brand'>, string> = {
  rose: '#e11d48',
  amber: '#f59e0b',
  green: '#22c55e',
  teal: '#14b8a6',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  slate: '#94a3b8',
};

export function AboutTab({ draft }: { draft: ProfileDraft }) {
  const disabled = draft.locked || draft.busy;
  const { personalization, set_personalization } = draft;

  function toggle_flag(flag: PrideFlag) {
    if (disabled) return;
    const selected = personalization.pride_flags.includes(flag);
    set_personalization({
      ...personalization,
      pride_flags: selected
        ? personalization.pride_flags.filter((value) => value !== flag)
        : [...personalization.pride_flags, flag],
    });
  }

  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-about-heading">
      <h3 id="profile-edit-about-heading" className={profile_classes.edit_section_heading}>
        About
      </h3>
      <p className={profile_classes.edit_section_lead}>
        Pronouns, country, this and that...
      </p>
      <div className={profile_classes.edit_field_stack}>
        <FloatingInput
          id="profile_pronouns"
          label="Pronouns"
          disabled={disabled}
          maxLength={40}
          value={personalization.pronouns}
          onChange={(event) => set_personalization({ ...personalization, pronouns: event.target.value })}
        />
        <div>
          <label htmlFor="profile_country" className={profile_classes.edit_field_label}>
            Country
          </label>
          <select
            id="profile_country"
            disabled={disabled}
            value={personalization.country}
            onChange={(event) => set_personalization({ ...personalization, country: event.target.value })}
          >
            {Object.entries(countries).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className={profile_classes.edit_field_label}>Pride flags</span>
          <div className={profile_classes.edit_flag_grid} role="group" aria-label="Pride flags">
            {pride_flags.map((flag) => {
              const active = personalization.pride_flags.includes(flag);
              return (
                <button
                  key={flag}
                  type="button"
                  className={`${active ? profile_classes.edit_flag_chip_active : profile_classes.edit_flag_chip}${disabled ? ` ${profile_classes.edit_flag_chip_disabled}` : ''}`}
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => toggle_flag(flag)}
                >
                  <PrideFlagTag flag={flag} />
                  {section_title(flag)}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label htmlFor="profile_avatar_flag" className={profile_classes.edit_field_label}>
            Avatar flag
          </label>
          <select
            id="profile_avatar_flag"
            disabled={disabled}
            value={personalization.avatar_flag}
            onChange={(event) =>
              set_personalization({ ...personalization, avatar_flag: event.target.value as PrideFlag | '' })
            }
          >
            <option value="">None</option>
            {pride_flags.map((flag) => (
              <option key={flag} value={flag}>
                {section_title(flag)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="profile_avatar_accessory" className={profile_classes.edit_field_label}>
            Avatar accessory
          </label>
          <select
            id="profile_avatar_accessory"
            disabled={disabled}
            value={personalization.avatar_accessory}
            onChange={(event) =>
              set_personalization({
                ...personalization,
                avatar_accessory: event.target.value as typeof personalization.avatar_accessory,
              })
            }
          >
            <option value="">None</option>
            {avatar_accessories.map((accessory) => (
              <option key={accessory} value={accessory}>
                {section_title(accessory)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className={profile_classes.edit_field_label}>Profile accent</span>
          <div className={profile_classes.edit_accent_row} role="radiogroup" aria-label="Profile accent">
            <button
              type="button"
              role="radio"
              aria-checked={personalization.accent === 'brand'}
              disabled={disabled}
              className={`${profile_classes.edit_accent_brand}${personalization.accent === 'brand' ? ` ${profile_classes.edit_accent_swatch_active}` : ''}`}
              onClick={() => set_personalization({ ...personalization, accent: 'brand' })}
            >
              MyPayIndia default
            </button>
            {profile_accents.filter((accent) => accent !== 'brand').map((accent) => (
              <button
                key={accent}
                type="button"
                role="radio"
                aria-checked={personalization.accent === accent}
                aria-label={section_title(accent)}
                disabled={disabled}
                title={section_title(accent)}
                className={`${profile_classes.edit_accent_swatch}${personalization.accent === accent ? ` ${profile_classes.edit_accent_swatch_active}` : ''}`}
                style={{ backgroundColor: accent_colors[accent], borderColor: darken(accent_colors[accent], 0.2) }}
                onClick={() => set_personalization({ ...personalization, accent })}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}