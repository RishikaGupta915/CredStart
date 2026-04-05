import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import '../global.css';

import { AppProvider } from '../src/context/appContext';
import AppNavigator from '../src/navigation/appNavigator';

export default function RootLayout() {
  return (
    <AppProvider>
      <AppNavigator />
      <StatusBar style="auto" />
    </AppProvider>
  );
}
