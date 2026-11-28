import { utility_classes } from '../../styles/utils.stylex.js';
import { profile_classes } from '../../styles/profiles.stylex.js';
import { button_classes } from '../../styles/buttons.stylex.js';
import { stat_classes } from '../../styles/stats.stylex.js';
import { agent_classes } from '../../styles/agent.stylex.js';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { AuthOpts } from '../../api/client.js';
import type { OrderMessage } from '../../api/shop.js';
import { list_order_messages, send_order_message } from '../../api/shop.js';
import { use_profile_resource } from '../../hooks/profile_resource.ts';
import { Empty, ErrorBox, LoadingRow } from '../ui/status.tsx';

const MAX_MESSAGE_LENGTH = 1000;

function authorInitial(author: string): string {
  const trimmed = author.replace(/^@/, '').trim();
  return (trimmed[0] ?? '?').toUpperCase();
}

function messageTimeLabel(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function OrderMessageRow({ message, viewer }: { message: OrderMessage; viewer: string }) {
  const mine = message.author.toLowerCase() === viewer.toLowerCase();
  const time = messageTimeLabel(message.created);

  if (mine) {
    return (
      <div className={`shop-message-row user ${agent_classes.message_row} ${agent_classes.message_row_user}`}>
        <span className={agent_classes.sender}>You</span>
        <div className={`shop-message user ${agent_classes.msg_user}`}>
          <p className={agent_classes.message_text}>{message.body}</p>
          <time className={profile_classes.order_message_time_user} dateTime={message.created}>{time}</time>
        </div>
      </div>
    );
  }

  return (
    <div className={`shop-message-row ${agent_classes.message_row}`}>
      <span className={agent_classes.sender}>@{message.author}</span>
      <div
        className={agent_classes.avatar_fallback_small}
        aria-hidden="true"
        title={`@${message.author}`}
      >
        {authorInitial(message.author)}
      </div>
      <div className={`shop-message ${agent_classes.msg_agent}`}>
        <div className={profile_classes.order_message_author}>@{message.author}</div>
        <p className={agent_classes.message_text}>{message.body}</p>
        <time className={stat_classes.sub} dateTime={message.created}>{time}</time>
      </div>
    </div>
  );
}

export function OrderMessages({ id, auth, username }: { id: number; auth: AuthOpts; username: string }) {
  const resource = use_profile_resource(() => list_order_messages(auth, id), `${id}:${auth.env}:${auth.token}`);
  const [body, set_body] = useState('');
  const [busy, set_busy] = useState(false);
  const [error, set_error] = useState<unknown>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const characterCountId = useId();
  const composerDisabled = busy || resource.loading;
  const nearLimit = body.length >= MAX_MESSAGE_LENGTH * 0.8;
  const characterCountClass = nearLimit ? agent_classes.character_count_near_limit : agent_classes.character_count;

  useLayoutEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, 140)}px`;
  }, [body]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (busy || !trimmed || trimmed.length > MAX_MESSAGE_LENGTH) return;
    set_busy(true);
    set_error(null);
    try {
      await send_order_message(auth, id, trimmed);
      set_body('');
      resource.reload();
    } catch (next_error) {
      set_error(next_error);
    } finally {
      set_busy(false);
    }
  }

  return (
    <section className={`mt-2 ${utility_classes.mt_2}`}>
      <h3>Order messages</h3>
      <p className={stat_classes.sub}>The buyer, seller, and gift recipient can read these messages</p>
      <ErrorBox error={error || resource.error} />
      <div className={`btn-row ${button_classes.row} ${utility_classes.row}`}>
        <button type="button" className="secondary" disabled={resource.loading || busy} onClick={resource.reload}>Refresh messages</button>
      </div>
      {resource.loading && <LoadingRow />}
      {!resource.loading && resource.data?.messages.length === 0 && <Empty>No messages yet.</Empty>}
      {!!resource.data?.messages.length && (
        <div
          className={profile_classes.order_messages_list}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Order messages"
        >
          {resource.data.messages.map((message) => (
            <OrderMessageRow key={message.id} message={message} viewer={username} />
          ))}
        </div>
      )}
      <form
        className={`shop-message-composer ${agent_classes.composer}`}
        onSubmit={(event) => {
          event.preventDefault();
          void send(body);
        }}
      >
        <div className={`shop-composer-input ${agent_classes.composer_input}`}>
          <textarea
            ref={inputRef}
            id="order_message"
            className={agent_classes.composer_textarea}
            value={body}
            onChange={(event) => set_body(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                event.preventDefault();
                void send(body);
              }
            }}
            placeholder={busy ? 'Sending...' : 'Message about this order…'}
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={composerDisabled}
            aria-label="Order message"
            aria-describedby={characterCountId}
          />
          <span
            id={characterCountId}
            className={`shop-character-count ${nearLimit ? 'near-limit ' : ''}${characterCountClass}`}
          >
            {body.length}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <button type="submit" className={agent_classes.submit_button} disabled={composerDisabled || !body.trim()}>
          {busy ? <span className={`spinner ${utility_classes.spinner} ${agent_classes.submit_spinner}`} aria-hidden="true" /> : 'Send'}
        </button>
      </form>
    </section>
  );
}