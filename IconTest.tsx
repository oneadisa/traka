import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function IconTest() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Icon Test</Text>
      
      <View style={styles.iconRow}>
        <Ionicons name="home-outline" size={32} color="#3498db" />
        <Text style={styles.label}>home-outline</Text>
      </View>
      
      <View style={styles.iconRow}>
        <Ionicons name="add-outline" size={32} color="#3498db" />
        <Text style={styles.label}>add-outline</Text>
      </View>
      
      <View style={styles.iconRow}>
        <Ionicons name="receipt-outline" size={32} color="#3498db" />
        <Text style={styles.label}>receipt-outline</Text>
      </View>
      
      <View style={styles.iconRow}>
        <Ionicons name="settings-outline" size={32} color="#3498db" />
        <Text style={styles.label}>settings-outline</Text>
      </View>
      
      <View style={styles.iconRow}>
        <Ionicons name="cash-outline" size={32} color="#3498db" />
        <Text style={styles.label}>cash-outline</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#2c3e50',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  label: {
    marginLeft: 15,
    fontSize: 16,
    color: '#2c3e50',
  },
});
