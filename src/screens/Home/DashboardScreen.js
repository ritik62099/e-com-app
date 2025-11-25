
// src/screens/Home/DashboardScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl, // ✅ Add this
} from 'react-native';
import AppHeader from '../../components/AppHeader';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { fetchDashboardStats, fetchRecentOrders, fetchBusinessProfile } from '../../services/api';

const DashboardScreen = ({ navigation }) => {
  const [businessName, setBusinessName] = useState("My Business");
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false); // ✅ For pull-to-refresh

  const loadData = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    setError(null);

    try {
      const [profileRes, statsRes, ordersRes] = await Promise.all([
        fetchBusinessProfile(),
        fetchDashboardStats(),
        fetchRecentOrders(),
      ]);

      setBusinessName(profileRes.data.businessName || "My Business");
      setProductsCount(statsRes.data.productsCount || 0);
      setOrdersCount(statsRes.data.ordersCount || 0);
      setPendingCount(statsRes.data.pendingCount || 0);
      setRecentOrders(ordersRes.data || []);
    } catch (err) {
      console.error("Dashboard error:", err.response?.data || err.message);
      setError("Failed to load dashboard");
      Alert.alert("Error", "Unable to load data. Please log in again.");
    } finally {
      setLoading(false);
      setRefreshing(false); // ✅ Stop refreshing
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ✅ Handle pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadData(true);
  };

  const handleNotificationPress = () => {
    Alert.alert("Notifications", "Coming soon!");
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  const handleAddProduct = () => {
    navigation.navigate('AddProduct');
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader
        businessName={businessName}
        onNotificationPress={handleNotificationPress}
        onProfilePress={handleProfilePress}
      />

      <FlatList
        data={recentOrders}
        keyExtractor={(item) => item._id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View>
              <Text style={styles.orderCustomer}>{item.customerName}</Text>
              <Text style={styles.orderTotal}>₹{item.total?.toLocaleString() || '0'}</Text>
            </View>
            <Text style={[styles.orderStatus, { 
              color: item.status === 'Delivered' ? '#4CAF50' : '#FF9800' 
            }]}>
              {item.status}
            </Text>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No recent orders</Text>
        }
        // ✅ Add RefreshControl
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007BFF']} // Android only
            tintColor="#007BFF"  // iOS only
          />
        }
        // ✅ Render stats above the list
        ListHeaderComponent={
          <>
            <View style={styles.statsRow}>
              <StatCard title="Products" value={productsCount} color="#4CAF50" />
              <StatCard title="Orders" value={ordersCount} color="#2196F3" />
              <StatCard title="Pending" value={pendingCount} color="#FF9800" />
            </View>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
          </>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={handleAddProduct}>
        <Icon name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const StatCard = ({ title, value, color }) => (
  <View style={[styles.statCard, { borderColor: color }]}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  statsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginHorizontal: 16,
    marginBottom: 12,
    marginTop: 10,
  },
  statCard: { 
    flex: 1, 
    marginHorizontal: 4, 
    padding: 16, 
    borderWidth: 2, 
    borderRadius: 12, 
    alignItems: 'center' 
  },
  statValue: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  statLabel: { 
    fontSize: 12, 
    color: '#666', 
    marginTop: 4 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#333',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  orderCard: { 
    backgroundColor: '#fff', 
    padding: 16, 
    marginHorizontal: 16,
    borderRadius: 12, 
    marginBottom: 12, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    elevation: 1,
  },
  orderCustomer: { fontWeight: '600' },
  orderTotal: { color: '#555', marginTop: 4 },
  orderStatus: { fontWeight: '600' },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    marginBottom: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
});

export default DashboardScreen;