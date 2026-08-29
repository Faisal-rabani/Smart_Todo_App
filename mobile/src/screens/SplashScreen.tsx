import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useAppDispatch } from '../redux/store';
import { loadStoredAuth } from '../redux/slices/authSlice';
import { Colors } from '../constants/colors';
import { BrandLogo } from '../components/BrandLogo';

type SplashScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Splash'>;
};

export const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const initializeAuth = async () => {
      const timer = new Promise((resolve) => setTimeout(resolve, 1400));

      try {
        const [authResult] = await Promise.all([
          dispatch(loadStoredAuth()).unwrap(),
          timer,
        ]);

        if (authResult && authResult.token) {
          navigation.replace('Home');
        } else {
          navigation.replace('Login');
        }
      } catch (error) {
        navigation.replace('Login');
      }
    };

    initializeAuth();
  }, [dispatch, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E3A8A" />
      <View style={styles.centerContent}>
        <BrandLogo size="large" color="#FFFFFF" />
      </View>
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#FFFFFF" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E3A8A', // Matching royal blue from screenshot
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 60,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
  },
});
