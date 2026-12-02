import { useCallback, useMemo, useRef, useState } from 'react';
import { update_profile } from '../../../api/profile.js';
import type {
  Profile,
  ProfileLink,
  ProfilePatch,
  ProfileSection,
  SectionType,
  StatusExpiry,
} from '../../../api/profile.js';
import type { AuthOpts } from '../../../api/client.js';
import { useToast } from '../../../context/toast_ctx.tsx';
import { profile_patch, safe_http_url, section_title } from '../../../utils/profiles.ts';

export type SectionRow = { id: number; section: ProfileSection };

export type ProfilePersonalization = Required<
  Pick<ProfilePatch, 'pronouns' | 'pride_flags' | 'avatar_flag' | 'avatar_accessory' | 'country' | 'accent'>
>;

export type ProfileEditTab = 'basics' | 'about' | 'status' | 'links' | 'layout' | 'updates';

export function use_profile_draft(profile: Profile, auth: AuthOpts, on_save: () => void) {
  const [bio, set_bio] = useState(profile.bio ?? '');
  const [personalization, set_personalization] = useState<ProfilePersonalization>({
    pronouns: profile.pronouns ?? '',
    pride_flags: profile.pride_flags ?? [],
    avatar_flag: profile.avatar_flag ?? '',
    avatar_accessory: profile.avatar_accessory ?? '',
    country: profile.country ?? '',
    accent: profile.accent ?? 'brand',
  });
  const [status_emoji, set_status_emoji] = useState(profile.status?.emoji ?? '');
  const [status_text, set_status_text] = useState(profile.status?.text ?? '');
  const [status_expiry, set_status_expiry] = useState<StatusExpiry>(
    profile.status?.expires_at === null ? 'never' : '1d',
  );
  const [expiry_changed, set_expiry_changed] = useState(false);
  const [visibility, set_visibility] = useState<'public' | 'private'>(
    profile.visibility === 'private' ? 'private' : 'public',
  );
  const [balance_visible, set_balance_visible] = useState(profile.balance_visible ?? false);
  const [links, set_links] = useState<ProfileLink[]>(profile.links ?? []);
  const [section_rows, set_section_rows] = useState<SectionRow[]>(() =>
    (profile.sections ?? []).map((section, id) => ({ id, section })),
  );
  const next_section_id = useRef(section_rows.length);
  const [section_type, set_section_type] = useState<SectionType>('shop');
  const [busy, set_busy] = useState(false);
  const [error, set_error] = useState<unknown>(null);
  const toast = useToast();
  const locked = profile.locked === true;
  const layout = useMemo(() => section_rows.map(({ section }) => section), [section_rows]);

  const draft_patch = useMemo(
    () =>
      profile_patch(profile, {
        bio,
        visibility,
        balance_visible,
        links,
        layout,
        personalization,
        status_emoji,
        status_text,
        status_expiry,
        expiry_changed,
      }),
    [
      profile,
      bio,
      visibility,
      balance_visible,
      links,
      layout,
      personalization,
      status_emoji,
      status_text,
      status_expiry,
      expiry_changed,
    ],
  );

  const dirty = Object.keys(draft_patch).length > 0;

  const preview_profile = useMemo((): Profile => {
    const has_status_draft = Boolean(status_text.trim() || status_emoji.trim());
    return {
      ...profile,
      bio,
      pronouns: personalization.pronouns,
      pride_flags: personalization.pride_flags,
      avatar_flag: personalization.avatar_flag,
      avatar_accessory: personalization.avatar_accessory,
      country: personalization.country,
      accent: personalization.accent,
      visibility,
      balance_visible,
      status: has_status_draft
        ? {
            emoji: status_emoji,
            text: status_text,
            expires_at: profile.status?.expires_at ?? null,
          }
        : profile.status,
    };
  }, [profile, bio, personalization, visibility, balance_visible, status_emoji, status_text]);

  function update_section(id: number, patch: Partial<ProfileSection>) {
    set_section_rows((previous) =>
      previous.map((row) =>
        row.id === id ? { ...row, section: { ...row.section, ...patch } } : row,
      ),
    );
  }

  function move_section(index: number, direction: number) {
    set_section_rows((previous) => {
      const next = [...previous];
      const destination = index + direction;
      if (destination < 0 || destination >= next.length) return previous;
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  }

  function add_section() {
    const id = next_section_id.current++;
    set_section_rows((previous) => [
      ...previous,
      {
        id,
        section: { type: section_type, visible: true, config: { title: section_title(section_type) } },
      },
    ]);
  }

  function update_link(index: number, patch: Partial<ProfileLink>) {
    set_links((previous) =>
      previous.map((link, current) => (current === index ? { ...link, ...patch } : link)),
    );
  }

  const reset_draft = useCallback(() => {
    set_bio(profile.bio ?? '');
    set_personalization({
      pronouns: profile.pronouns ?? '',
      pride_flags: profile.pride_flags ?? [],
      avatar_flag: profile.avatar_flag ?? '',
      avatar_accessory: profile.avatar_accessory ?? '',
      country: profile.country ?? '',
      accent: profile.accent ?? 'brand',
    });
    set_status_emoji(profile.status?.emoji ?? '');
    set_status_text(profile.status?.text ?? '');
    set_status_expiry(profile.status?.expires_at === null ? 'never' : '1d');
    set_expiry_changed(false);
    set_visibility(profile.visibility === 'private' ? 'private' : 'public');
    set_balance_visible(profile.balance_visible ?? false);
    set_links(profile.links ?? []);
    set_section_rows((profile.sections ?? []).map((section, id) => ({ id, section })));
    next_section_id.current = profile.sections?.length ?? 0;
    set_section_type('shop');
    set_error(null);
  }, [profile]);

  const clear_status = useCallback(() => {
    set_status_emoji('');
    set_status_text('');
  }, []);

  async function save(event?: React.FormEvent) {
    event?.preventDefault();
    if (busy || locked) return;
    if (links.some((link) => !safe_http_url(link.url))) {
      set_error(new Error('Every social link needs an http or https URL.'));
      return;
    }
    if (!Object.keys(draft_patch).length) {
      toast.info('No changes to save');
      return;
    }
    set_busy(true);
    set_error(null);
    try {
      await update_profile(auth, draft_patch);
      toast.success('Profile saved');
      on_save();
    } catch (next_error) {
      set_error(next_error);
    } finally {
      set_busy(false);
    }
  }

  return {
    locked,
    busy,
    error,
    dirty,
    bio,
    set_bio,
    personalization,
    set_personalization,
    status_emoji,
    set_status_emoji,
    status_text,
    set_status_text,
    status_expiry,
    set_status_expiry,
    set_expiry_changed,
    visibility,
    set_visibility,
    balance_visible,
    set_balance_visible,
    links,
    set_links,
    section_rows,
    set_section_rows,
    section_type,
    set_section_type,
    update_section,
    move_section,
    add_section,
    update_link,
    preview_profile,
    reset_draft,
    clear_status,
    save,
  };
}

export type ProfileDraft = ReturnType<typeof use_profile_draft>;