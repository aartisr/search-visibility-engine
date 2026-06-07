import { AdminEditorPage } from '@/components/admin/AdminEditorPage';

export default async function AdminEditorRoutePage({ params }) {
  const resolved = await params;
  const slug = resolved.slug?.[0] || 'home';
  return <AdminEditorPage slug={slug} />;
}
