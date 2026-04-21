import { notFound } from 'next/navigation';
import { getAgentsData } from '@/data/agents';
import SimulateClient from './SimulateClient';

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

// Dynamic rendering for real-time agent updates
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AgentSimulatePage({ params }: Props) {
  const { slug } = await params;
  
  const agentsData = await getAgentsData();
  
  let foundAgent = null;
  for (const category of agentsData) {
    for (const module of category.content.modules) {
      const agent = module.items.find((item) => 
        item.slug === slug
      );
      if (agent) {
        foundAgent = agent;
        break;
      }
    }
    if (foundAgent) break;
  }

  if (!foundAgent) {
    notFound();
  }

  return <SimulateClient agent={foundAgent} slug={slug} agentsData={agentsData} />;
}

