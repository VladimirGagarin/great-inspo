import { useState } from 'react';
import { Btn, Field, Switch, TextArea, TextInput } from '../ui';
import { loadConfigPersist, saveConfigPersist } from '../../lib/persist';
import { templateCommentsPremium } from '../../state';

const PREMIUM_PASS = 'Bohrium-107';

const NOTES = {
  x: 'Replies render under the tweet, X style.',
  facebook: 'Comments render as Facebook comment bubbles under the actions row.',
  instagram: 'Comments render above the “View all” line, Instagram style.',
  linkedin: 'Comments render as LinkedIn comment bubbles under the reactions.',
  wechat: 'Shown in the Moments comment box and the “liked by” row.',
  tumblr: 'Each entry becomes a reblog in the chain (name + message).',
  slack: 'The first entry is used as the thread replier in the replies row.',
  storm: 'Each entry becomes a stacked reply under the main post.',
  chat: 'Entries render as conversation bubbles — even rows are outgoing.',
};

export default function CommentsPanel({ cfg, api }) {
  const locked = templateCommentsPremium(cfg.template) && !loadConfigPersist()?.premiumUnlocked;
  const [pass, setPass] = useState('');
  const [passErr, setPassErr] = useState('');
  const [unlocked, setUnlocked] = useState(!locked);

  const unlock = (e) => {
    e.preventDefault();
    if (pass.trim() === PREMIUM_PASS) {
      saveConfigPersist({ ...(loadConfigPersist() || {}), premiumUnlocked: true });
      setUnlocked(true);
      setPassErr('');
      return;
    }
    setPassErr('Incorrect password.');
  };

  if (!unlocked) {
    return (
      <div className="stack">
        <p className="muted small">This is a premium feature.</p>
        <form className="tpl-lock-card" style={{ padding: 14, maxHeight: 'none' }} onSubmit={unlock}>
          <div className="tpl-lock-head" style={{ marginBottom: 10 }}>
            <span className="tpl-premium">PREMIUM</span>
            <b style={{ fontSize: 15 }}>Password required</b>
            <p className="muted small">Only people with the password can access premium comments.</p>
            <p className="muted small">
              Contact for password: <a className="tpl-lock-link" href="tel:+254741146031">+254 741 146 031</a>
              {' · '}
              <a className="tpl-lock-link" href="https://wa.me/254741146031" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </p>
          </div>
          <label className="fld">
            <span className="fld-label">Password</span>
            <input className="textinput" type="password" value={pass} onChange={(e) => { setPass(e.target.value); setPassErr(''); }} placeholder="Password" />
          </label>
          {passErr && <p className="tpl-lock-err">{passErr}</p>}
          <div className="row" style={{ marginTop: 10 }}>
            <button type="submit" className="btn btn-primary">Unlock</button>
          </div>
        </form>
      </div>
    );
  }
  const items = cfg.comments.items;
  const template = cfg.template;

  const setItem = (i, key, v) =>
    api.updateLive((c) => ({
      ...c,
      comments: {
        ...c.comments,
        items: c.comments.items.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)),
      },
    }));

  const addItem = () =>
    api.update((c) => ({
      ...c,
      comments: {
        ...c.comments,
        items: [...c.comments.items, { name: 'New user', text: 'New comment', verified: false }],
      },
    }));

  const toggleVerified = (i) =>
    api.update((c) => ({
      ...c,
      comments: {
        ...c.comments,
        items: c.comments.items.map((it, idx) => (idx === i ? { ...it, verified: !it.verified } : it)),
      },
    }));

  const removeItem = (i) =>
    api.update((c) => ({
      ...c,
      comments: { ...c.comments, items: c.comments.items.filter((_, idx) => idx !== i) },
    }));

  const setLikedBy = (v) =>
    api.updateLive((c) => ({ ...c, comments: { ...c.comments, likedBy: v } }));

  return (
    <div className="stack">
      <Switch
        label="Show comments on card"
        hint="Turn the comment preview on or off"
        checked={cfg.show.comments}
        onChange={(v) => api.update((c) => ({ ...c, show: { ...c.show, comments: v } }))}
      />
      <p className="muted small">{NOTES[template] || 'Edit the comment content for this card.'}</p>

      {items.length === 0 && (
        <p className="muted small">No comments yet — add one below.</p>
      )}

      {items.map((item, i) => (
        <div className="cmt-item" key={i}>
          <div className="cmt-head">
            <span className="cmt-idx">{i + 1}</span>
            <TextInput
              value={item.name}
              placeholder="Username"
              onFocus={api.checkpoint}
              onChange={(v) => setItem(i, 'name', v)}
            />
            <button
              type="button"
              className={`cmt-verify ${item.verified ? 'is-on' : ''}`}
              title={item.verified ? 'Remove verified badge' : 'Give verified badge'}
              onClick={() => toggleVerified(i)}
            >
              ✓
            </button>
            <button
              type="button"
              className="cmt-del"
              title="Remove comment"
              onClick={() => removeItem(i)}
            >
              ✕
            </button>
          </div>
          <TextArea
            value={item.text}
            rows={2}
            placeholder="Comment text"
            onFocus={api.checkpoint}
            onChange={(v) => setItem(i, 'text', v)}
          />
        </div>
      ))}

      <div className="row">
        <Btn onClick={addItem} variant="solid">+ Add comment</Btn>
        {items.length > 0 && (
          <Btn onClick={() => api.update((c) => ({ ...c, comments: { ...c.comments, items: [] } }))}>
            Clear all
          </Btn>
        )}
      </div>

      {template === 'wechat' && (
        <>
          <div className="divider" />
          <Field label="Liked by" hint="comma-separated names">
            <TextInput
              value={cfg.comments.likedBy}
              placeholder="Alex Chen, Sam Ortiz"
              onFocus={api.checkpoint}
              onChange={setLikedBy}
            />
          </Field>
        </>
      )}
    </div>
  );
}
