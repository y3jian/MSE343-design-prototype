import { Stack } from 'expo-router';
import { C } from '../../theme';

export default function SignupLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.page } }} />;
}
