import { PillarPage, pillarMetadata } from '@/lib/pillar-route';

export const revalidate = 300;
const PATH = '/clinical-research-course';

export const generateMetadata = () => pillarMetadata(PATH);

export default function Page() {
  return <PillarPage path={PATH} name="Clinical research course" />;
}
