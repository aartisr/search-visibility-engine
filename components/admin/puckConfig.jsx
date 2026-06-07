'use client';

import { createElement } from 'react';
import { Puck } from '@puckeditor/core';
import {
  AnalyticsSnapshotBlock,
  ChannelMatrixBlock,
  CtaBlock,
  FeatureGridBlock,
  HeroBlock,
  IntegrationGridBlock,
  NarrativeBlock,
  PricingBlock,
  StatGridBlock,
  StrategyBoardBlock,
  WorkflowBlock
} from '@/components/site/blocks';
import { analyticsProfiles, channelCatalog, strategyCatalog, workflowCatalog } from '@/packages/core/src/index.js';

const componentMap = {
  HeroBlock,
  NarrativeBlock,
  StatGridBlock,
  FeatureGridBlock,
  StrategyBoardBlock,
  ChannelMatrixBlock,
  AnalyticsSnapshotBlock,
  WorkflowBlock,
  PricingBlock,
  IntegrationGridBlock,
  CtaBlock
};

const jsonField = label => ({ type: 'textarea', label });

const baseTextFields = {
  eyebrow: { type: 'text', label: 'Eyebrow' },
  title: { type: 'text', label: 'Title' },
  body: { type: 'textarea', label: 'Body' }
};

const renderBlock = (name, props) => createElement(componentMap[name], props);

export const puckConfig = {
  components: {
    HeroBlock: {
      label: 'Hero',
      fields: {
        ...baseTextFields,
        primaryLabel: { type: 'text', label: 'Primary label' },
        primaryHref: { type: 'text', label: 'Primary href' },
        secondaryLabel: { type: 'text', label: 'Secondary label' },
        secondaryHref: { type: 'text', label: 'Secondary href' },
        badge: { type: 'text', label: 'Badge' }
      },
      defaultProps: {
        title: 'Headline',
        body: 'Page intro.',
        primaryLabel: 'Primary action',
        primaryHref: '/',
        secondaryLabel: 'Secondary action',
        secondaryHref: '/',
        badge: 'Signal'
      },
      render: props => renderBlock('HeroBlock', props)
    },
    NarrativeBlock: {
      label: 'Narrative',
      fields: {
        ...baseTextFields,
        pointsJson: jsonField('Points JSON')
      },
      defaultProps: {
        title: 'Narrative section',
        body: '',
        pointsJson: '[]'
      },
      render: props => renderBlock('NarrativeBlock', props)
    },
    StatGridBlock: {
      label: 'Stat grid',
      fields: {
        title: { type: 'text', label: 'Title' },
        body: { type: 'textarea', label: 'Body' },
        itemsJson: jsonField('Items JSON')
      },
      defaultProps: {
        title: 'Stats',
        body: '',
        itemsJson: '[{"label":"Metric","value":"0"}]'
      },
      render: props => renderBlock('StatGridBlock', props)
    },
    FeatureGridBlock: {
      label: 'Feature grid',
      fields: {
        ...baseTextFields,
        itemsJson: jsonField('Items JSON')
      },
      defaultProps: {
        title: 'Features',
        body: '',
        itemsJson: '[{"title":"Feature title","body":"Feature description"}]'
      },
      render: props => renderBlock('FeatureGridBlock', props)
    },
    StrategyBoardBlock: {
      label: 'Strategy board',
      fields: {
        ...baseTextFields,
        strategyIdsCsv: {
          type: 'text',
          label: 'Strategy IDs CSV',
          helperText: strategyCatalog.map(item => item.id).join(', ')
        }
      },
      defaultProps: {
        title: 'Strategy board',
        body: '',
        strategyIdsCsv: ''
      },
      render: props => renderBlock('StrategyBoardBlock', props)
    },
    ChannelMatrixBlock: {
      label: 'Channel matrix',
      fields: {
        ...baseTextFields,
        channelIdsCsv: {
          type: 'text',
          label: 'Channel IDs CSV',
          helperText: channelCatalog.map(item => item.id).join(', ')
        }
      },
      defaultProps: {
        title: 'Channels',
        body: '',
        channelIdsCsv: ''
      },
      render: props => renderBlock('ChannelMatrixBlock', props)
    },
    AnalyticsSnapshotBlock: {
      label: 'Analytics snapshot',
      fields: {
        ...baseTextFields,
        profileId: {
          type: 'select',
          label: 'Analytics profile',
          options: analyticsProfiles.map(profile => ({ label: profile.title, value: profile.id }))
        }
      },
      defaultProps: {
        title: 'Analytics snapshot',
        body: '',
        profileId: analyticsProfiles[0].id
      },
      render: props => renderBlock('AnalyticsSnapshotBlock', props)
    },
    WorkflowBlock: {
      label: 'Workflow',
      fields: {
        ...baseTextFields,
        workflowId: {
          type: 'select',
          label: 'Workflow',
          options: workflowCatalog.map(workflow => ({ label: workflow.title, value: workflow.id }))
        }
      },
      defaultProps: {
        title: 'Workflow',
        body: '',
        workflowId: workflowCatalog[0].id
      },
      render: props => renderBlock('WorkflowBlock', props)
    },
    PricingBlock: {
      label: 'Pricing',
      fields: {
        ...baseTextFields,
        plansJson: jsonField('Plans JSON')
      },
      defaultProps: {
        title: 'Pricing',
        body: '',
        plansJson: '[{"name":"Plan","price":"$0","summary":"Summary","features":["Feature"]}]'
      },
      render: props => renderBlock('PricingBlock', props)
    },
    IntegrationGridBlock: {
      label: 'Integration grid',
      fields: {
        ...baseTextFields,
        itemsJson: jsonField('Items JSON')
      },
      defaultProps: {
        title: 'Integrations',
        body: '',
        itemsJson: '[{"title":"Integration","body":"What it does"}]'
      },
      render: props => renderBlock('IntegrationGridBlock', props)
    },
    CtaBlock: {
      label: 'CTA panel',
      fields: {
        title: { type: 'text', label: 'Title' },
        body: { type: 'textarea', label: 'Body' },
        primaryLabel: { type: 'text', label: 'Primary label' },
        primaryHref: { type: 'text', label: 'Primary href' },
        secondaryLabel: { type: 'text', label: 'Secondary label' },
        secondaryHref: { type: 'text', label: 'Secondary href' }
      },
      defaultProps: {
        title: 'CTA',
        body: '',
        primaryLabel: 'Get started',
        primaryHref: '/',
        secondaryLabel: 'Learn more',
        secondaryHref: '/'
      },
      render: props => renderBlock('CtaBlock', props)
    }
  }
};

export { Puck };
