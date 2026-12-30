import StatusScreen, { StatusName } from '@/components/StatusScreen';

export const instant = false;

type PageProps = {
  searchParams: Promise<{ state?: string }>;
};

function validState(value?: string): StatusName | undefined {
  return value === 'pending' || value === 'approved' || value === 'rejected'
    ? value
    : undefined;
}

export default async function Page({ searchParams }: PageProps) {
  const { state } = await searchParams;
  return <StatusScreen previewState={validState(state)} />;
}