import type { CSSProperties } from 'react';
import { utility_classes } from '../../styles/utils.stylex.js';
import { Link } from 'react-router-dom';

export function AppFooter({ version, style, className }: { version: string; style?: CSSProperties; className?: string }) {
  return (
    <p className={`muted ${utility_classes.muted}${className ? ` ${className}` : ''}`} style={{ fontSize: '0.8rem', marginTop: 24, ...style }}>
      <Link to="/i/release_notes">v{version.toLocaleLowerCase()}</Link>
      {' | '}
      <a href="https://discord.com/invite/A4ZKY4JGCy" target="_blank" rel="noreferrer">Discord</a>
      {' | '}
      <Link to="/i/acknowledgements">acknowledgements</Link>
    </p>
  );
}
