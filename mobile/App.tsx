/**
 * Main App Component
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

// Screens
import ModeSelectionScreen from './src/screens/ModeSelectionScreen';
import LiveWorkoutGameplayScreen from './src/screens/LiveWorkoutGameplayScreen';
import WorkoutSummaryScreen from './src/screens/WorkoutSummaryScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#0f2319' },
        }}
        initialRouteName="Home"
      >
        <Stack.Screen name="Home" component={ModeSelectionScreen} />
        <Stack.Screen name="LiveWorkout" component={LiveWorkoutGameplayScreen} />
        <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
