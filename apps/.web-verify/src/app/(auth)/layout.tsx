import Image from 'next/image';
import { photo } from '@/lib/site';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-page grid min-h-[70vh] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">{children}</div>
      <Image src={photo('learners-with-certificates')} alt="" width={1200} height={900} sizes="50vw" className="hidden aspect-[4/3] w-full rounded-2xl object-cover lg:block" />
    </div>
  );
}
