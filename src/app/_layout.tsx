import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Text, TextInput } from 'react-native';

import { AppProvider } from '@/data/app-state';
import { colors } from '@/components/recipe-ui';

SplashScreen.preventAutoHideAsync();

const TextWithDefaults = Text as unknown as {
  defaultProps?: { style?: object };
};
const textDefaultProps = TextWithDefaults.defaultProps;
TextWithDefaults.defaultProps = {
  ...textDefaultProps,
  style: [textDefaultProps?.style, { fontFamily: 'Poppins_400Regular' }],
};

const TextInputWithDefaults = TextInput as unknown as {
  defaultProps?: { style?: object };
};
const inputDefaultProps = TextInputWithDefaults.defaultProps;
TextInputWithDefaults.defaultProps = {
  ...inputDefaultProps,
  style: [inputDefaultProps?.style, { fontFamily: 'Poppins_400Regular' }],
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
        }}
      />
    </AppProvider>
  );
}
