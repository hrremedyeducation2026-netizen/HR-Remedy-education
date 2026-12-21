import { PillarPage, pillarMetadata } from '@/lib/pillar-route';

export const revalidate = 300;
const PATH = '/clinical-research-practical-training';

export const generateMetadata = () => pillarMetadata(PATH);

export default function Page() {
  return <PillarPage path={PATH} name="Clinical research practical training" />;
}
