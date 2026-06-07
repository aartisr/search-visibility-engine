import Link from 'next/link';
import { analyticsProfiles, channelCatalog, formatNumber, formatPercent, splitCsv, strategyCatalog, workflowCatalog } from '@/packages/core/src/index.js';

const parseJson = (value, fallback) => {
  if (!value || !String(value).trim()) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const getStrategies = strategyIdsCsv => {
  const ids = splitCsv(strategyIdsCsv);
  return ids.length > 0 ? strategyCatalog.filter(item => ids.includes(item.id)) : strategyCatalog;
};

const getChannels = channelIdsCsv => {
  const ids = splitCsv(channelIdsCsv);
  return ids.length > 0 ? channelCatalog.filter(item => ids.includes(item.id)) : channelCatalog;
};

const getProfile = profileId => analyticsProfiles.find(profile => profile.id === profileId) || analyticsProfiles[0];

const getWorkflow = workflowId => workflowCatalog.find(workflow => workflow.id === workflowId) || workflowCatalog[0];

const ActionLink = ({ className, href, children }) => (
  href?.startsWith('/') ? <Link href={href} className={className}>{children}</Link> : <a href={href} className={className}>{children}</a>
);

export const HeroBlock = props => (
  <section className="hero-block surface-glow">
    <div className="hero-copy">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h1>{props.title}</h1>
      {props.body && <p className="lead">{props.body}</p>}
      <div className="hero-actions">
        {props.primaryLabel && <ActionLink className="button dark" href={props.primaryHref || '/'}>{props.primaryLabel}</ActionLink>}
        {props.secondaryLabel && <ActionLink className="button ghost" href={props.secondaryHref || '/'}>{props.secondaryLabel}</ActionLink>}
      </div>
    </div>
    <div className="hero-side">
      {props.badge && <div className="floating-badge">{props.badge}</div>}
      <div className="signal-card">
        <span>Signal coverage</span>
        <strong>SEO + GEO + publicity + proof</strong>
        <p>Designed for multi-channel discoverability with maintainable boundaries.</p>
      </div>
    </div>
  </section>
);

export const NarrativeBlock = props => {
  const points = parseJson(props.pointsJson, []);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      {points.length > 0 && (
        <div className="bullet-grid">
          {points.map(point => <article key={point} className="bullet-card">{point}</article>)}
        </div>
      )}
    </section>
  );
};

export const StatGridBlock = props => {
  const items = parseJson(props.itemsJson, []);

  return (
    <section className="content-section">
      {props.title && <h2>{props.title}</h2>}
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="stat-grid">
        {items.map(item => (
          <article key={`${item.label}-${item.value}`} className="stat-card">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </article>
        ))}
      </div>
    </section>
  );
};

export const FeatureGridBlock = props => {
  const items = parseJson(props.itemsJson, []);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="feature-grid">
        {items.map(item => (
          <article key={item.title} className="feature-card">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export const StrategyBoardBlock = props => {
  const items = getStrategies(props.strategyIdsCsv);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="strategy-grid">
        {items.map(item => (
          <article key={item.id} className="strategy-card">
            <div className="strategy-topline">
              <span>{item.pillar}</span>
              <span>{item.impact} impact</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <ul className="tag-list">
              {item.tactics.map(tactic => <li key={tactic}>{tactic}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};

export const ChannelMatrixBlock = props => {
  const channels = getChannels(props.channelIdsCsv);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="channel-grid">
        {channels.map(channel => (
          <article key={channel.id} className="channel-card">
            <span>{channel.family}</span>
            <h3>{channel.label}</h3>
            <p>{channel.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export const AnalyticsSnapshotBlock = props => {
  const profile = getProfile(props.profileId);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title || profile.title}</h2>
      <p className="section-copy">{props.body || profile.summary}</p>
      <div className="analytics-grid">
        {profile.highlights.map(item => (
          <article key={item.label} className="metric-card">
            <span>{item.label}</span>
            <strong>{typeof item.value === 'number' ? formatNumber(item.value) : item.value}</strong>
            <em>{typeof item.change === 'number' ? formatPercent(item.change) : item.change}</em>
          </article>
        ))}
      </div>
      <div className="insight-list">
        {profile.channels.map(channel => (
          <article key={channel.label} className="insight-card">
            <h3>{channel.label}</h3>
            <p>{channel.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export const WorkflowBlock = props => {
  const workflow = getWorkflow(props.workflowId);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title || workflow.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="workflow-rail">
        {workflow.steps.map((step, index) => (
          <article key={step} className="workflow-step">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <p>{step}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export const PricingBlock = props => {
  const plans = parseJson(props.plansJson, []);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="pricing-grid">
        {plans.map(plan => (
          <article key={plan.name} className="pricing-card">
            <span>{plan.name}</span>
            <strong>{plan.price}</strong>
            <p>{plan.summary}</p>
            <ul className="tag-list">
              {(plan.features || []).map(feature => <li key={feature}>{feature}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};

export const IntegrationGridBlock = props => {
  const items = parseJson(props.itemsJson, []);

  return (
    <section className="content-section">
      {props.eyebrow && <p className="eyebrow">{props.eyebrow}</p>}
      <h2>{props.title}</h2>
      {props.body && <p className="section-copy">{props.body}</p>}
      <div className="integration-grid">
        {items.map(item => (
          <article key={item.title} className="integration-card">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export const CtaBlock = props => (
  <section className="cta-panel">
    <div>
      <h2>{props.title}</h2>
      {props.body && <p>{props.body}</p>}
    </div>
    <div className="hero-actions">
      {props.primaryLabel && <ActionLink className="button dark" href={props.primaryHref || '/'}>{props.primaryLabel}</ActionLink>}
      {props.secondaryLabel && <ActionLink className="button ghost" href={props.secondaryHref || '/'}>{props.secondaryLabel}</ActionLink>}
    </div>
  </section>
);
