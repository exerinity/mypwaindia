import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import type { AuthOpts } from '../../../../api/client.js';
import { ProfileUpdates } from '../../updates.tsx';

export function UpdatesTab({
  username,
  auth,
  locked,
}: {
  username: string;
  auth: AuthOpts;
  locked: boolean;
}) {
  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-updates-heading">
      <h3 id="profile-edit-updates-heading" className={profile_classes.edit_section_heading}>
        Updates
      </h3>
      <p className={profile_classes.edit_section_lead}>
        Short updates on your profile - not apart of other changes
      </p>
      <ProfileUpdates username={username} auth={auth} owner locked={locked} />
    </section>
  );
}