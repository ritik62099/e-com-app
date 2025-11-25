// src/screens/OrdersScreen.js
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const OrdersScreen = () => {
  const [orders, setOrders] = useState([
    { id: '1', customerName: 'Amit', products: 2, total: '₹1,200', status: 'Pending' },
    { id: '2', customerName: 'Sneha', products: 1, total: '₹450', status: 'Dispatched' },
    { id: '3', customerName: 'Vikram', products: 3, total: '₹2,100', status: 'Delivered' },
  ]);

  const updateOrderStatus = (id) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === id
          ? { ...order, status: order.status === 'Pending' ? 'Dispatched' : 'Delivered' }
          : order
      )
    );
    Alert.alert('Success', 'Order status updated!');
  };

  const renderStatusBadge = (status) => {
    let color = '#FF9800';
    if (status === 'Dispatched') color = '#2196F3';
    if (status === 'Delivered') color = '#4CAF50';

    return (
      <View style={[styles.statusBadge, { backgroundColor: color + '20', borderColor: color }]}>
        <Text style={{ color }}>{status}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>All Orders</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View>
              <Text style={styles.customerName}>{item.customerName}</Text>
              <Text style={styles.orderDetails}>{item.products} items • {item.total}</Text>
            </View>
            {renderStatusBadge(item.status)}
            {item.status !== 'Delivered' && (
              <TouchableOpacity
                style={styles.updateButton}
                onPress={() => updateOrderStatus(item.id)}
              >
                <Icon name="check-circle" size={20} color="#4CAF50" />
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  orderCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
  },
  customerName: { fontSize: 16, fontWeight: '600' },
  orderDetails: { fontSize: 14, color: '#666', marginTop: 4 },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  updateButton: {
    padding: 8,
  },
});

export default OrdersScreen;