import { utility_classes } from '../../styles/utils.stylex.js';
import { button_classes } from '../../styles/buttons.stylex.js';
import type { AuthOpts } from '../../api/client.js';
import { get_my_profile } from '../../api/profile.js';
import { useAuth } from '../../context/auth_ctx.tsx';
import { usePageTitle } from '../../hooks/page_title.ts';
import { use_profile_resource } from '../../hooks/profile_resource.ts';
import { ErrorBox, LoadingRow } from '../../components/ui/status.tsx';
import { EditorShell } from '../../components/profile/edit/editor_shell.tsx';

export default function EditProfilePage() {
  usePageTitle('My profile');
  const { active } = useAuth();
  if (!active) return null;
  return (
    <ProfileEditor
      key={`${active.env}:${active.token}`}
      auth={{ token: active.token, env: active.env }}
      username={active.username}
    />
  );
}

function ProfileEditor({ auth, username }: { auth: AuthOpts; username: string }) {
  const resource = use_profile_resource(() => get_my_profile(auth), `${auth.env}:${auth.token}`);

  return (
    <>
      <ErrorBox error={resource.error} />
      {!!resource.error && (
        <div className={`btn-row ${button_classes.row} ${utility_classes.row}`}>
          <button type="button" className="secondary" onClick={resource.reload}>
            Retry
          </button>
        </div>
      )}
      {resource.loading && <LoadingRow />}
      {resource.data && (
        <EditorShell
          key={JSON.stringify(resource.data)}
          profile={resource.data}
          auth={auth}
          username={username}
          on_save={resource.reload}
        />
      )}
    </>
  );
}