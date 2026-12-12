import { useState } from 'react';
import { TEMPLATES } from '../../state';
import { GREETINGS } from '../../cards/greetings';
import { loadConfigPersist, saveConfigPersist } from '../../lib/persist';

const PREMIUM_PASS = 'Bhorium-107';

const MARKS = {
  x: '𝕏',
  facebook: 'f',
  instagram: '◉',
  tiktok: '♪',
  quote: '”',
  threads: '@',
  linkedin: 'in',
  whatsapp: '✆',
  youtube: '▶',
  reddit: 'r/',
  telegram: '➤',
  snapchat: '👻',
  wechat: '💬',
  pinterest: 'P',
  tumblr: 't',
  mastodon: 'm',
  bluesky: '☁',
  discord: '◎',
  slack: '#',
  quora: 'Q',
  medium: 'M',
  spotify: '♫',
  podcast: '🎙',
  glass: '◈',
  neu: '◍',
  elegant: '❝',
  polaroid: '▣',
  magazine: 'N',
  mesh: '✦',
  noir: '●',
  vaporwave: '△',
  minimal: '—',
  news: '▤',
  storm: '≡',
  chat: '✉',
  ripped: '✂',
  visualizer: '▁',
  vinyl: '◎',
  'bounty-posty': '✦',
  twitch: '◉',
  github: '⌘',
  wikipedia: 'W',
  resume: '▤',
  hackernews: 'Y',
  didyouknow: '?',
  success: '🏆',
  christmas: '🎄',
  eid: '☪',
  diwali: '🪔',
  birthday: '🎂',
  sorry: '🙏',
  thankyou: '❀',
  recovery: '🌷',
  newyear: '🎆',
  valentine: '❤',
  wedding: '💍',
  goodluck: '🍀',
  mothersday: '💐',
  fathersday: '👔',
  ramadan: '🌙',
};

const HUES = {
  x: 210, facebook: 214, instagram: 330, tiktok: 350, quote: 32,
  threads: 205, linkedin: 200, whatsapp: 160, youtube: 0, reddit: 18,
  telegram: 198, snapchat: 50, wechat: 145, pinterest: 355, tumblr: 210,
  mastodon: 250, bluesky: 207, discord: 245, slack: 300, quora: 4, medium: 145,
  spotify: 141, podcast: 280,
  glass: 255, neu: 215, elegant: 38, polaroid: 32, magazine: 0,
  mesh: 290, noir: 0, vaporwave: 310, minimal: 220, news: 0,
  storm: 210, chat: 150, ripped: 35, visualizer: 195, vinyl: 348,
  'bounty-posty': 36, twitch: 270, github: 215, wikipedia: 205, resume: 215, hackernews: 25,
  success: 45, christmas: 350, eid: 175, diwali: 285, birthday: 330, sorry: 220, didyouknow: 190,
  thankyou: 30, recovery: 160, newyear: 230, valentine: 345, wedding: 42, goodluck: 135,
  mothersday: 325, fathersday: 212, ramadan: 260,
};

export default function TemplatePanel({ cfg, api }) {
  const [cat, setCat] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('category');
    if (requestedCategory === 'social' || requestedCategory === 'aesthetic') return requestedCategory;
    return TEMPLATES.find((item) => item.id === params.get('template'))?.cat === 'aesthetic' ? 'aesthetic' : 'social';
  });
  const [unlocked, setUnlocked] = useState(() => Boolean(loadConfigPersist()?.premiumUnlocked));
  const [pendingTemplate, setPendingTemplate] = useState(null);
  const [pass, setPass] = useState('');
  const [passErr, setPassErr] = useState('');
  const list = TEMPLATES.filter((t) => (t.cat === 'aesthetic' ? 'aesthetic' : 'social') === cat);
  const freeSuggestions = TEMPLATES.filter((t) => !t.premium).slice(0, 4);

  const setCategory = (category) => {
    setCat(category);
    const url = new URL(window.location.href);
    url.searchParams.set('category', category);
    window.history.replaceState({}, '', url);
  };

  const applyTemplate = (template) => {
    const presetMsgs = Object.values(GREETINGS).map((g) => g.msg);
    api.update((c) => ({
      ...c,
      template,
      body: (!c.body.trim() || presetMsgs.includes(c.body)) && GREETINGS[template] ? GREETINGS[template].msg : c.body,
    }));
    const templateCategory = TEMPLATES.find((item) => item.id === template)?.cat === 'aesthetic' ? 'aesthetic' : 'social';
    setCat(templateCategory);
    const url = new URL(window.location.href);
    url.searchParams.set('template', template);
    url.searchParams.set('category', templateCategory);
    window.history.replaceState({}, '', url);
  };

  const selectTemplate = (template) => {
    const t = TEMPLATES.find((item) => item.id === template);
    if (t?.premium && !unlocked) {
      setPendingTemplate(template);
      setPass('');
      setPassErr('');
      return;
    }
    applyTemplate(template);
  };

  const unlock = (e) => {
    e.preventDefault();
    if (pass.trim() === PREMIUM_PASS) {
      saveConfigPersist({ ...(loadConfigPersist() || {}), premiumUnlocked: true });
      setUnlocked(true);
      const next = pendingTemplate;
      setPendingTemplate(null);
      setPass('');
      setPassErr('');
      if (next) applyTemplate(next);
      return;
    }
    setPassErr('Incorrect password.');
  };

  return (
    <div>
      <div className="tpl-cats">
        <button
          type="button"
          className={`tpl-cat ${cat === 'social' ? 'is-active' : ''}`}
          onClick={() => setCategory('social')}
        >
          Social
        </button>
        <button
          type="button"
          className={`tpl-cat ${cat === 'aesthetic' ? 'is-active' : ''}`}
          onClick={() => setCategory('aesthetic')}
        >
          Aesthetic
          <span className="tpl-premium">PREMIUM</span>
        </button>
      </div>
      <div className="tpl-grid">
        {list.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tpl ${cfg.template === t.id ? 'is-active' : ''} ${t.premium && !unlocked ? 'is-locked' : ''}`}
            onClick={() => selectTemplate(t.id)}
          >
            <span
              className="tpl-mark"
              style={{ background: `linear-gradient(135deg, hsl(${HUES[t.id]} 80% 55%), hsl(${(HUES[t.id] + 40) % 360} 75% 45%))` }}
            >
              {MARKS[t.id]}
            </span>
            <span className="tpl-text">
              <b>{t.name}</b>
              <i>{t.hint}</i>
            </span>
            {t.premium && <span className="tpl-premium">{unlocked ? 'PREMIUM' : 'LOCKED'}</span>}
          </button>
        ))}
      </div>

      {pendingTemplate && (
        <div className="tpl-lock-overlay" role="dialog" aria-modal="true" aria-label="Premium template locked">
          <form className="tpl-lock-card" onSubmit={unlock}>
            <div className="tpl-lock-head">
              <span className="tpl-premium">PREMIUM</span>
              <b>Enter password to unlock this theme</b>
              <p className="muted small">Only people with the password can access premium templates.</p>
              <p className="muted small">
                Contact for password: <a className="tpl-lock-link" href="tel:+254741146031">+254 741 146 031</a>
                {' · '}
                <a className="tpl-lock-link" href="https://wa.me/254741146031" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </p>
            </div>
            <label className="fld">
              <span className="fld-label">Password</span>
              <input
                className="textinput"
                type="password"
                value={pass}
                onChange={(e) => { setPass(e.target.value); setPassErr(''); }}
                placeholder="Password"
                autoFocus
              />
            </label>
            {passErr && <p className="tpl-lock-err">{passErr}</p>}
            <div className="row">
              <button type="submit" className="btn btn-primary">Unlock</button>
              <button type="button" className="btn" onClick={() => setPendingTemplate(null)}>Cancel</button>
            </div>
            <div className="divider" />
            <div className="fld">
              <span className="fld-label">Free template suggestions</span>
              <div className="tpl-suggest">
                {freeSuggestions.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="tpl-suggest-btn"
                    onClick={() => { setPendingTemplate(null); applyTemplate(t.id); }}
                  >
                    <span className="tpl-mark" style={{ background: `linear-gradient(135deg, hsl(${HUES[t.id]} 80% 55%), hsl(${(HUES[t.id] + 40) % 360} 75% 45%))` }}>{MARKS[t.id]}</span>
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
