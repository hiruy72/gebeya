import { Redirect } from 'expo-router';

export default function AdminTabRedirect(): React.ReactElement {
  return <Redirect href="/admin/dashboard" />;
}
