import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/redux/store';
import { AppNavigator } from './src/navigation/AppNavigator';
import { setUnauthorizedHandler } from './src/services/api';
import { logoutUser } from './src/redux/slices/authSlice';
import { resetTaskState } from './src/redux/slices/taskSlice';

const RootApp: React.FC = () => {
  useEffect(() => {
    // Register global 401 interceptor handler
    setUnauthorizedHandler(() => {
      store.dispatch(logoutUser());
      store.dispatch(resetTaskState());
    });
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
};

export default RootApp;
