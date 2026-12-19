import type { ComponentType } from 'react';
import { lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { layout_classes } from '../../styles/layout.stylex.js';
import { useAuth } from '../../context/auth_ctx.tsx';
import { storageGet, storageSet, KEYS } from '../../utils/storage.ts';
import { profile_path } from '../../utils/profiles.ts';
import {
  CloseIcon,
  DashboardIcon,
  UserIcon,
  TransferIcon,
  HistoryIcon,
  LinkIcon,
  TrophyIcon,
  LeaderboardIcon,
  TeamIcon,
  NotesIcon,
  NewspaperIcon,
  StoreIcon,
  SettingsIcon,
  ExternalIcon,
  TerminalIcon,
  ChevronDown,
  AgentIcon,
  ProfilesIcon,
} from '../ui/icons.tsx';

const Logo = lazy(() => import('../ui/logo.tsx').then((m) => ({ default: m.Logo })));

interface NavItem {
  to?: string;
  href?: string;
  label: string;
  loggedOutLabel?: string;
  end?: boolean;
  icon?: ComponentType<{ size?: number }>;
  iconSrc?: string;
  iconSize?: number;
  external?: boolean;
  requireAuth?: boolean;
  loggedOutOnly?: boolean;
  own_profile?: boolean;
}
interface NavGroup { title: string; items: NavItem[]; defaultTitle?: string; loggedOutTitle?: string }

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Your account',
    loggedOutTitle: 'MyPWAIndia',
    items: [
      { to: '/dash', label: 'Dashboard', loggedOutLabel: 'Welcome', end: true, icon: DashboardIcon },
      { to: '/account', label: 'Account info', icon: UserIcon, requireAuth: true },
      { to: '/account/agent', label: 'Agent', icon: AgentIcon, requireAuth: true },
      { to: '/account/transfer', label: 'Transfer funds', icon: TransferIcon, requireAuth: true },
      { to: '/account/history', label: 'Transaction history', icon: HistoryIcon, requireAuth: true },
      { to: '/account/links', label: 'Payment links', icon: LinkIcon, requireAuth: true },
      { to: '/subscriptions', label: 'Subscriptions', icon: StoreIcon, requireAuth: true },
      { to: '/iotm', label: 'Investment Opportunities™', icon: TrophyIcon, requireAuth: true },
    ],
  },
  {
    title: 'Community',
    items: [
      { label: 'My profile', icon: UserIcon, requireAuth: true, own_profile: true },
      { to: '/account/profile', label: 'Edit profile', icon: ProfilesIcon, requireAuth: true },
      { to: '/account/shop', label: 'Shop and purchases', icon: StoreIcon, requireAuth: true },
      { to: '/discover', label: 'Discover', icon: ProfilesIcon },
    ],
  },
  {
    title: 'Meta',
    loggedOutTitle: 'MyPayIndia',
    items: [
      { to: '/leaderboard', label: 'Leaderboard', icon: LeaderboardIcon },
      { to: '/team', label: 'Meet the team', icon: TeamIcon },
      { to: '/news', label: 'News', icon: NewspaperIcon },
      { to: '/i/release_notes', label: 'Release notes', icon: NotesIcon },
      { href: 'https://mypayindia.com/', label: 'MyPayIndia.com', icon: LinkIcon, external: true },
    ],
  },
  {
    title: 'More from MyPayIndia',
    items: [
      { href: 'https://share.mypayindia.com', label: 'MyShareIndia', iconSrc: '/i/myshareindia.webp', iconSize: 32, loggedOutOnly: true, external: true },
      { href: 'https://drive.mypayindia.com', label: 'MyDriveIndia', iconSrc: '/i/mydriveindia.webp', iconSize: 32, loggedOutOnly: true, external: true },
    ]
  },
  {
    title: 'App management',
    items: [
      { to: '/settings', label: 'Settings', icon: SettingsIcon },
      { to: '/i/command', label: 'MyCLiIndia', icon: TerminalIcon },
    ],
    defaultTitle: 'MyPWAIndia',
    loggedOutTitle: 'More',
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation();
  const settings_layout = location.pathname.startsWith('/settings/');
  const { active } = useAuth();
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(storageGet<string[]>(KEYS.SIDEBAR_COLLAPSED, [])));
  const active_target = NAV_GROUPS.flatMap((group) => group.items)
    .filter((item) => (!item.requireAuth || active) && (!item.loggedOutOnly || !active) && item.to)
    .map((item) => item.own_profile && active ? profile_path(active.username) : item.to!)
    .filter((target) => location.pathname === target || location.pathname.startsWith(`${target}/`))
    .sort((a, b) => b.length - a.length)[0];

  function toggleGroup(title: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      storageSet(KEYS.SIDEBAR_COLLAPSED, Array.from(next));
      return next;
    });
  }

  return (
    <>
      <div
        className={`mpi-sidebaroverlay ${open ? `open ${layout_classes.overlay_open}` : layout_classes.overlay}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`mpi-sidebar ${open ? 'open ' : ''}${settings_layout ? (open ? layout_classes.sidebar_settings_open : layout_classes.sidebar_settings) : (open ? layout_classes.sidebar_open : layout_classes.sidebar)}`} aria-label="Main navigation">
        <div className={`mpi-sidebarmobile-header ${layout_classes.mobile_header}`}>
          <Suspense fallback={null}>
            <Logo height={32} className={`mpi-sidebarlogo ${layout_classes.sidebar_logo}`} />
          </Suspense>
          <button className={`mpi-sidebarclose-btn ${layout_classes.close_btn}`} onClick={onClose} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => {
            if (item.requireAuth && !active) return false;
            if (item.loggedOutOnly && active) return false;
            return true;
          });

          if (!visibleItems.length) return null;

          const displayTitle = !active && group.loggedOutTitle ? group.loggedOutTitle : (group.defaultTitle ?? group.title);
          const isCollapsed = collapsed.has(group.title);

          return (
            <div key={group.title}>
              <button
                type="button"
                className={`mpi-sidebar-group-toggle ${layout_classes.group_toggle}`}
                onClick={() => toggleGroup(group.title)}
                aria-expanded={!isCollapsed}
              >
                <h4 className={layout_classes.group_title}>{displayTitle}</h4>
                <span className={`mpi-sidebar-group-chevron ${isCollapsed ? `collapsed ${layout_classes.group_chevron_collapsed}` : layout_classes.group_chevron}`}>
                  <ChevronDown size={13} />
                </span>
              </button>
              <div className={`links ${isCollapsed ? `mpi-sidebar-group-links--collapsed ${layout_classes.links_collapsed}` : layout_classes.links}`}>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const label = !active && item.loggedOutLabel ? item.loggedOutLabel : item.label;
                  const iconNode = item.iconSrc ? (
                    <img
                      src={item.iconSrc}
                      alt=""
                      width={item.iconSize ?? 18}
                      height={item.iconSize ?? 18}
                      aria-hidden
                      style={{ display: 'block', objectFit: 'contain' }}
                    />
                  ) : Icon ? (
                    <Icon />
                  ) : null;
                  const target = item.own_profile && active ? profile_path(active.username) : item.to!;
                  if (item.external) {
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={onClose}
                        className={layout_classes.link}
                      >
                        {iconNode}
                        <span>{label}</span>
                        <ExternalIcon />
                      </a>
                    );
                  }
                  return (
                    <NavLink
                      key={target}
                      to={target}
                      end={item.end}
                      onClick={onClose}
                      className={() => {
                        if (target !== active_target) return layout_classes.link;
                        return location.pathname === target ? `active ${layout_classes.link_active}` : `active active-parent ${layout_classes.link_active_parent}`;
                      }}
                    >
                      {iconNode}
                      <span>{label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}

      </aside>
    </>
  );
}
