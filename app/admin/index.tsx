import { Redirect } from 'expo-router';

export default function AdminIndex(): React.ReactElement {
  return <Redirect href="/admin/dashboard" />;
}
