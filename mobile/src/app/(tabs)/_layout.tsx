import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';
import { Icon, type IconName } from '../../components/Icon';
import { tap } from '../../components/ui';
import { useDerived } from '../../state/store';
import { C, F } from '../../theme';

const icon =
  (name: IconName) =>
  ({ color }: { color: ColorValue }) => <Icon name={name} size={23} color={color} />;

/** Primary navigation as a bottom tab bar within thumb reach (F7) — same five sections as the web nav. */
export default function TabsLayout() {
  const { unreadCount } = useDerived();
  return (
    <Tabs
      screenListeners={{ tabPress: () => tap() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: '#8c8478',
        tabBarLabelStyle: { fontFamily: F.bold, fontSize: 11 },
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.line, ...(Platform.OS === 'android' ? { height: 64, paddingBottom: 8 } : {}) },
        tabBarBadgeStyle: { backgroundColor: C.dangerSolid, fontFamily: F.bold, fontSize: 11 },
        sceneStyle: { backgroundColor: C.page },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: icon('compass') }} />
      <Tabs.Screen name="trips" options={{ title: 'Trips', tabBarIcon: icon('briefcase') }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages', tabBarIcon: icon('message') }} />
      <Tabs.Screen name="notifications" options={{ title: 'Alerts', tabBarIcon: icon('bell'), tabBarBadge: unreadCount > 0 ? unreadCount : undefined }} />
    </Tabs>
  );
}
