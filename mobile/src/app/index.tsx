import { Redirect } from 'expo-router';

/** The prototype starts at Login, like the web version. */
export default function Index() {
  return <Redirect href="/login" />;
}
