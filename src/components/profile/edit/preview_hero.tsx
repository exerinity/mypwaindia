import { utility_classes } from '../../../styles/utils.stylex.js';
import { profile_classes } from '../../../styles/profiles.stylex.js';
import { card_classes } from '../../../styles/cards.stylex.js';
import type { Profile } from '../../../api/profile.js';
import { ProfileIdentity, profile_accent_style } from '../identity.tsx';
import { ExternalIcon } from '../../ui/icons.tsx';

const MOAR = 'https://mypayindia.com/account/profile';

export function PreviewHero({
  profile,
  username,
  locked,
}: {
  profile: Profile;
  username: string;
  locked: boolean;
}) {
  const accent_style = profile_accent_style(profile.accent);
  const preview_profile: Profile = {
    ...profile,
    badges: ['PREVIEW', ...(profile.badges ?? [])],
  };

  return (
    <section
      className={`card profile-edit-hero ${card_classes.card} ${profile_classes.edit_hero}`}
      style={accent_style}
      aria-label="Profile preview"
    >
      <ProfileIdentity profile={preview_profile} username={username} followers={profile.followers} />
      {profile.bio?.trim() && (
        <p className={`profile_prose ${profile_classes.prose} ${profile_classes.edit_hero_bio}`}>{profile.bio}</p>
      )}
      {locked && (
        <p className={`muted ${utility_classes.muted}`} style={{ marginTop: 12, marginBottom: 0, fontSize: '0.88rem' }}>
          Your profile is locked!
        </p>
      )}
      <div className={profile_classes.edit_moar_cta}>
        <p className={profile_classes.edit_moar_cta_text}>
          Not everything can be edited here - to edit more, please log in to MyPayIndia.com
        </p>
        <a
          className="btn secondary compact"
          href={MOAR}
          target="_blank"
          rel="noopener noreferrer"
        >
          Go <ExternalIcon size={14} />
        </a>
      </div>
    </section>
  );
}