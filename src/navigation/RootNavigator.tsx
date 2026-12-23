import React from 'react';
import {
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { APP_SCHEME, WEB_BASE_URL } from '@/config';
import { MainTabNavigator } from '@/navigation/MainTabNavigator';
import { navRef } from '@/navigation/navRef';
import { ForgotPasswordScreen } from '@/screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { OnboardingScreen } from '@/screens/auth/OnboardingScreen';
import { OtpVerifyScreen } from '@/screens/auth/OtpVerifyScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { ResetExpiredScreen } from '@/screens/auth/ResetExpiredScreen';
import { ResetPasswordScreen } from '@/screens/auth/ResetPasswordScreen';
import { SplashScreen } from '@/screens/auth/SplashScreen';
import { CatalogScreen } from '@/screens/catalog/CatalogScreen';
import { ProductDetailScreen } from '@/screens/catalog/ProductDetailScreen';
import { GigiChatScreen } from '@/screens/gigi/GigiChatScreen';
import { GigiHistoryScreen } from '@/screens/gigi/GigiHistoryScreen';
import { GigiResultsScreen } from '@/screens/gigi/GigiResultsScreen';
import { BlockedUsersScreen } from '@/screens/profile/BlockedUsersScreen';
import { ChangePasswordScreen } from '@/screens/profile/ChangePasswordScreen';
import { DeleteAccountScreen } from '@/screens/profile/DeleteAccountScreen';
import { DeleteAccountSuccessScreen } from '@/screens/profile/DeleteAccountSuccessScreen';
import { PrivacyTermsScreen } from '@/screens/profile/PrivacyTermsScreen';
import { ProfileEditScreen } from '@/screens/profile/ProfileEditScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { RecipientDetailScreen } from '@/screens/recipients/RecipientDetailScreen';
import { RecipientFormScreen } from '@/screens/recipients/RecipientFormScreen';
import { WishlistManageScreen } from '@/screens/wishlist/WishlistManageScreen';
import { WishlistPublicScreen } from '@/screens/wishlist/WishlistPublicScreen';
import { colors } from '@/theme';
import type { RootStackParamList } from '@/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const STACK_OPTIONS: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: 220,
  gestureEnabled: true,
  freezeOnBlur: true,
  contentStyle: { backgroundColor: colors.canvas },
};

const ROOT_FADE_OPTIONS: NativeStackNavigationOptions = {
  animation: 'fade',
  animationDuration: 200,
  gestureEnabled: false,
};

const MODAL_OPTIONS: NativeStackNavigationOptions = {
  animation: 'slide_from_bottom',
  animationDuration: 240,
};

const LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [`${APP_SCHEME}://`, WEB_BASE_URL].filter(Boolean),
  config: {
    screens: {
      WishlistPublic: 'w/:token',
      ResetPassword: { path: 'reset-password', alias: ['password-change'] },
    },
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer ref={navRef} linking={LINKING}>
      <Stack.Navigator initialRouteName="Splash" screenOptions={STACK_OPTIONS}>
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={ROOT_FADE_OPTIONS}
        />
        <Stack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={ROOT_FADE_OPTIONS}
        />
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={ROOT_FADE_OPTIONS}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={MODAL_OPTIONS}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={MODAL_OPTIONS}
        />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="ResetExpired" component={ResetExpiredScreen} />
        <Stack.Screen name="OtpVerify" component={OtpVerifyScreen} />
        <Stack.Screen
          name="GigiChat"
          component={GigiChatScreen}
          options={MODAL_OPTIONS}
        />
        <Stack.Screen name="GigiResults" component={GigiResultsScreen} />
        <Stack.Screen name="GigiHistory" component={GigiHistoryScreen} />
        <Stack.Screen name="Catalog" component={CatalogScreen} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen
          name="RecipientDetail"
          component={RecipientDetailScreen}
        />
        <Stack.Screen
          name="RecipientForm"
          component={RecipientFormScreen}
          options={MODAL_OPTIONS}
        />
        <Stack.Screen name="WishlistManage" component={WishlistManageScreen} />
        <Stack.Screen name="WishlistPublic" component={WishlistPublicScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="PrivacyTerms" component={PrivacyTermsScreen} />
        <Stack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        <Stack.Screen
          name="DeleteAccountSuccess"
          component={DeleteAccountSuccessScreen}
          options={ROOT_FADE_OPTIONS}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
