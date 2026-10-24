import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { registerForPushNotifications } from "./notifications/push";

import { LoginScreen } from "./screens/LoginScreen";
import { SignupScreen } from "./screens/SignupScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { TransactionsScreen } from "./screens/TransactionsScreen";
import { AddTransactionScreen } from "./screens/AddTransactionScreen";
import { GoalsScreen } from "./screens/GoalsScreen";
import { ProfileScreen } from "./screens/ProfileScreen";

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Dashboard: undefined;
  Transactions: undefined;
  AddTransaction: undefined;
  Goals: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { sessionReady, hasSession } = useAuth();

  useEffect(() => {
    if (!sessionReady) return;
    if (!hasSession) return;
    // Register push token (best-effort).
    registerForPushNotifications().catch(() => {});
  }, [sessionReady, hasSession]);

  if (!sessionReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
        {!hasSession ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Login" }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Sign up" }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: "Dashboard" }} />
            <Stack.Screen name="Transactions" component={TransactionsScreen} options={{ title: "Transactions" }} />
            <Stack.Screen name="AddTransaction" component={AddTransactionScreen} options={{ title: "Add transaction" }} />
            <Stack.Screen name="Goals" component={GoalsScreen} options={{ title: "Goals" }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: "Profile" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

