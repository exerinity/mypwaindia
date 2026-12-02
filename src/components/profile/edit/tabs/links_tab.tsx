import { utility_classes } from '../../../../styles/utils.stylex.js';
import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import { profile_platforms } from '../../../../api/profile.js';
import type { ProfilePlatform } from '../../../../api/profile.js';
import { FloatingInput } from '../../../ui/floating_input.tsx';
import { PlusIcon } from '../../../ui/icons.tsx';
import { resolveSocialSite, SocialIcon } from '../../../ui/social_icons.tsx';
import { safe_http_url } from '../../../../utils/profiles.ts';
import type { ProfileDraft } from '../use_profile_draft.ts';

export function LinksTab({ draft }: { draft: ProfileDraft }) {
  const disabled = draft.locked || draft.busy;

  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-links-heading">
      <h3 id="profile-edit-links-heading" className={profile_classes.edit_section_heading}>
        External links
      </h3>
      <p className={profile_classes.edit_section_lead}>
        Links shown on your public profile
      </p>
      {draft.links.map((link, index) => {
        const url = safe_http_url(link.url);
        const site = resolveSocialSite(link.platform, url) ?? 'website';
        return (
          <div className={profile_classes.edit_link_row} key={index}>
            <div className={profile_classes.edit_link_row_head}>
              <span className={profile_classes.edit_link_icon} aria-hidden="true">
                <SocialIcon site={site} />
              </span>
              <label htmlFor={`profile_platform_${index}`} className={profile_classes.edit_field_label} style={{ margin: 0 }}>
                Platform
              </label>
              <select
                id={`profile_platform_${index}`}
                disabled={disabled}
                value={link.platform}
                onChange={(event) => draft.update_link(index, { platform: event.target.value as ProfilePlatform })}
              >
                {profile_platforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
            </div>
            <FloatingInput
              id={`profile_url_${index}`}
              label="URL"
              disabled={disabled}
              type="url"
              required
              value={link.url}
              onChange={(event) => draft.update_link(index, { url: event.target.value })}
            />
            <button
              type="button"
              className={`secondary compact ${utility_classes.mt_1}`}
              disabled={disabled}
              onClick={() => draft.set_links(draft.links.filter((_, current) => current !== index))}
            >
              Remove link
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="secondary"
        disabled={disabled}
        onClick={() => draft.set_links([...draft.links, { platform: 'website', url: '' }])}
      >
        <PlusIcon size={14} /> Add link
      </button>
    </section>
  );
}