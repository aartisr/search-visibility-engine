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

export function PageRenderer({ page }) {
  return (
    <main className="page-shell">
      {page.blocks.map((block, index) => {
        const Component = componentMap[block.type];
        if (!Component) {
          return null;
        }

        return <Component key={`${page.slug}-${block.type}-${index}`} {...block.props} />;
      })}
    </main>
  );
}
