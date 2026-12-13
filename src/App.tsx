import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import BookScreen from './screens/BookScreen';
import {preloadSounds} from './sounds';

export default function App() {
  useEffect(() => {
    preloadSounds();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <BookScreen />
    </SafeAreaProvider>
  );
}
