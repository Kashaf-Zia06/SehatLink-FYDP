import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTintColor: '#0D6EFD',
          headerTitleStyle: { fontWeight: '700', fontSize: 17, color: '#1A1A2E' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#F7F9FC' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
        <Stack.Screen name="vault" options={{ headerShown: false }} />
        <Stack.Screen name="upload-record" options={{ headerShown: false }} />
        <Stack.Screen name="search" options={{ title: 'Search Results', headerBackTitle: 'Home' }} />
        <Stack.Screen name="hospital/[id]" options={{ title: 'Hospital Details', headerBackTitle: 'Back' }} />
        <Stack.Screen name="doctor/[id]" options={{ title: 'Doctor Profile', headerBackTitle: 'Back' }} />
      </Stack>
    </AuthProvider>
  );
}
