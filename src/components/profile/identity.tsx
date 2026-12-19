import { utility_classes } from '../../styles/utils.stylex.js';
import { profile_classes } from '../../styles/profiles.stylex.js';
import { shell_classes } from '../../styles/shell.stylex.js';
import { stat_classes } from '../../styles/stats.stylex.js';
import { lbteam_classes, pride_flag_class } from '../../styles/lbteam.stylex.js';
import { useEffect, useState } from 'react';
import type { Profile, ProfileAccent, ProfileStatus } from '../../api/profile.js';
import { avatar_accessories, pride_flags, profile_accents } from '../../api/profile.js';
import { HoverTip, PrideFlagTag } from '../data/team_member_card.tsx';
import { AgeTag, type Age } from '../ui/age_tag.tsx';
import { VerifiedIcon, WalletIcon } from '../ui/icons.tsx';
import { country_flag_emoji, safe_http_url } from '../../utils/profiles.ts';
import { darken, isLight } from '../../utils/colors.js';
import { formatINR } from '../../utils/money.js';

const accents = { rose: '#e11d48', amber: '#f59e0b', green: '#22c55e', teal: '#14b8a6', blue: '#3b82f6', violet: '#8b5cf6', slate: '#94a3b8' };
const accessories = { cat_ears_black: '#242424', cat_ears_white: '#f5f5f5', cat_ears_orange: '#e99b45', cat_ears_gray: '#888888' };

export function profile_accent_style(accent?: ProfileAccent | null): React.CSSProperties | undefined {
  if (!accent || accent === 'brand' || !profile_accents.includes(accent)) return;
  const color = accents[accent];
  return { '--brand': color, '--brand-dark': darken(color, 0.15), '--brand-text': isLight(color) ? '#000' : '#fff' } as React.CSSProperties;
}

export function ProfileIdentity({ profile, username, followers, member_age, on_avatar_click }: {
  profile: Profile; username: string; followers?: number | null; member_age?: Age | null; on_avatar_click?: (avatar_url: string) => void;
}) {
  const avatar_url = safe_http_url(profile.avatar_url);
  const banner_url = safe_http_url(profile.banner_url);
  const country = profile.country?.toUpperCase();
  const follower_count = followers ?? profile.followers;
  const country_flag = country_flag_emoji(country);
  const rating_tip = profile.seller_rating ? `${profile.seller_rating.average.toFixed(1)} stars out of 5 from ${profile.seller_rating.count} purchases` : '';
  return <>
    {banner_url && <img className={`profile_banner ${profile_classes.banner}`} src={banner_url} alt="Profile banner" />}
    {avatar_url && <ProfileAvatar profile={profile} username={username} size={128} with_banner={Boolean(banner_url)} on_avatar_click={on_avatar_click} />}
    <div className={`row mt-1 ${utility_classes.row} ${utility_classes.mt_1}`}>
      <h1 className={`mt-0 ${utility_classes.mt_0}`} style={{ marginBottom: 0 }}>@{profile.username ?? username}</h1>
      {profile.verified && <HoverTip tip="Verified"><span className={`row ${utility_classes.row}`} role="img" aria-label="Verified">
        <VerifiedIcon size={24} />
      </span></HoverTip>}
    </div>
    <div className={`${stat_classes.sub} mt-1 ${profile_classes.meta} ${utility_classes.mt_1}`}>
      {profile.pronouns && <HoverTip tip="Pronouns"><span>{profile.pronouns}</span></HoverTip>}
      {country && <span className={`row tight ${utility_classes.tight} ${utility_classes.row}`}>{country_flag && <HoverTip tip={profile.country_name || country}><span role="img" aria-label={profile.country_name || country}>{country_flag}</span></HoverTip>}<HoverTip tip="Country"><span>{profile.country_name || country}</span></HoverTip></span>}
      {follower_count != null && follower_count > 0 && <span>{follower_count} {follower_count === 1 ? 'follower' : 'followers'}</span>}
      {profile.seller_rating && profile.seller_rating.count > 0 && <HoverTip tip={rating_tip}><span className={profile_classes.seller_rating} aria-label={rating_tip}>
        <svg className={profile_classes.seller_rating_star} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.2 18.2 21.1 12 17.8 5.8 21.1 7 14.2 2 9.3 8.9 8.3" /></svg>
        <span className={profile_classes.seller_rating_score}>{profile.seller_rating.average.toFixed(1)}</span>
        <span>({profile.seller_rating.count})</span>
      </span></HoverTip>}
      {profile.balance_visible && profile.balance != null && <HoverTip tip="Account balance"><span className={`row tight ${utility_classes.tight} ${utility_classes.row}`} aria-label="Account balance"><WalletIcon />{formatINR(profile.balance)}</span></HoverTip>}
      {!!profile.pride_flags?.length && <span className={`row tight ${utility_classes.tight} ${utility_classes.row}`}>
        {profile.pride_flags.filter((flag) => pride_flags.includes(flag)).map((flag) => <PrideFlagTag key={flag} flag={flag} />)}
      </span>}
      {profile.member_since && <span>Joined <time dateTime={profile.member_since}>{new Date(profile.member_since).toLocaleDateString()}</time>{member_age && <> <AgeTag age={member_age} /></>}</span>}
    </div>
    {profile.status && <ProfileStatusLine status={profile.status} />}
    {!!profile.badges?.length && <div className={`row mt-1 ${utility_classes.row} ${utility_classes.mt_1}`}>{profile.badges.map((badge) => <span className={`pill profile_badge ${shell_classes.pill_profile_badge}`} key={badge}>{badge}</span>)}</div>}
  </>;
}

export function ProfileAvatar({ profile, username, size, with_banner = false, on_avatar_click }: {
  profile: Profile; username: string; size: number; with_banner?: boolean; on_avatar_click?: (avatar_url: string) => void;
}) {
  const avatar_url = safe_http_url(profile.avatar_url);
  const avatar_flag = pride_flags.find((flag) => flag === profile.avatar_flag);
  const accessory = avatar_accessories.find((value) => value === profile.avatar_accessory);
  if (!avatar_url) return null;
  return <div className={`profile_avatar_frame ${with_banner ? profile_classes.avatar_frame_with_banner : profile_classes.avatar_frame}`} style={{ width: size, height: size, borderRadius: 24 * size / 128, ...(!with_banner && accessory ? { marginTop: 12 * size / 128 } : {}) }}>
    {accessory && <svg className={`profile_avatar_accessory ${profile_classes.avatar_accessory}`} viewBox="0 0 100 100" aria-label={accessory.replace(/_/g, ' ')} role="img"
      style={{ '--ear-fur': accessories[accessory], '--ear-inner': '#e8a3b8' } as React.CSSProperties}>
      <path d="M4 40 L14 3 Q16 -1 19 2 L46 28 Z" fill="var(--ear-fur)" />
      <path d="M13 34 L18 13 L34 29 Z" fill="var(--ear-inner)" />
      <path d="M96 40 L86 3 Q84 -1 81 2 L54 28 Z" fill="var(--ear-fur)" />
      <path d="M87 34 L82 13 L66 29 Z" fill="var(--ear-inner)" />
    </svg>}
    {avatar_flag && <span className={`pride-flag pride-flag--${avatar_flag} ${pride_flag_class(avatar_flag)} profile_avatar_flag ${lbteam_classes.pride_flag_avatar}`} aria-hidden="true" />}
    <img className={`profile_avatar ${profile_classes.avatar}`} src={avatar_url} alt={`@${username}'s avatar`} style={{ width: size, height: size, ...(avatar_flag ? { padding: 6 * size / 128 } : {}), ...(on_avatar_click ? { cursor: 'pointer' } : {}) }} onClick={on_avatar_click ? () => on_avatar_click(avatar_url) : undefined} />
  </div>;
}

function ProfileStatusLine({ status }: { status: ProfileStatus }) {
  const [now, set_now] = useState(Date.now());
  const expires_at = status.expires_at ? Date.parse(status.expires_at) : null;
  useEffect(() => {
    set_now(Date.now());
    if (expires_at === null || !Number.isFinite(expires_at)) return;
    const timer = window.setTimeout(() => set_now(Date.now()), Math.min(2147483647, Math.max(0, expires_at - Date.now())));
    return () => window.clearTimeout(timer);
  }, [expires_at]);
  if (expires_at !== null && (!Number.isFinite(expires_at) || expires_at <= now)) return null;
  return <div className={`row mt-1 ${utility_classes.row} ${utility_classes.mt_1}`}>
    <HoverTip tip="Current status"><span className={`pill ${shell_classes.pill_profile_status}`}>
      <span className={`profile_prose ${profile_classes.prose}`}>{status.emoji}{status.emoji && status.text ? ' ' : ''}{status.text}</span>
    </span></HoverTip>
  </div>;
}
