import { Body } from './shared';
import { accentOf, cardBackground, cardVars } from './helpers';

export default function DidYouKnowCard({ cfg }) {
  const accent = accentOf(cfg, '#168a8a');
  const bg = cardBackground(cfg, '#f7fffb', '#0d2420');
  const mark = (cfg.watermarkText || '').trim();
  return (
    <div className={`card-root sc-dyk ${cfg.dark ? 'is-dark' : ''}`} style={cardVars(cfg, { accent, bg })}>
      <div className="sc-dyk-glow" aria-hidden="true" />
      <div className="sc-dyk-top">
        <div className="sc-dyk-label"><span className="sc-dyk-dot" />DID YOU KNOW?</div>
        <div className="sc-dyk-q" aria-hidden="true">?</div>
      </div>

      <div className="sc-dyk-main">
        <div className="sc-dyk-copy" style={{ fontSize: `${cfg.style.fontSize + 10}px` }}>
          <Body text={cfg.body} />
        </div>
        {cfg.photo.src && (
          <div className="sc-dyk-media">
            <img className="sc-dyk-photo" src={cfg.photo.src} alt="" />
          </div>
        )}
      </div>

      <div className="sc-dyk-footer">
        <span className="sc-dyk-by">{cfg.author ? `By ${cfg.author}` : 'GreatInspo'}</span>
        {mark ? <b className="sc-dyk-mark">{mark}</b> : <span className="sc-dyk-mark sc-dyk-mark-muted">#DidYouKnow</span>}
      </div>
    </div>
  );
}
