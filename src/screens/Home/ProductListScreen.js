// src/screens/Home/ProductListScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Image, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext'; // ✅ Import AuthContext

const ProductListScreen = ({ navigation }) => {
  const { userToken } = useAuth(); // ✅ Get token from context
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // ✅ Fetch products from backend
  const fetchProducts = async () => {
    try {
      if (!userToken) throw new Error("Not logged in");

      const response = await axios.get('http://192.168.56.1:5000/api/products', {
        headers: { Authorization: `Bearer ${userToken}` }, // ✅ Use AuthContext token
      });

      setProducts(response.data);
    } catch (err) {
      console.error("Fetch products error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to load products. Please log in again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete product
  const handleDeleteProduct = async (id) => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeletingId(id);
            try {
              if (!userToken) throw new Error("Not logged in");

              await axios.delete(`http://192.168.56.1:5000/api/products/${id}`, {
                headers: { Authorization: `Bearer ${userToken}` }, // ✅ Use AuthContext token
              });

              setProducts(products.filter(p => p._id !== id));
              Alert.alert("Success", "Product deleted!");
            } catch (err) {
              console.error("Delete error:", err.response?.data || err.message);
              const message = err.response?.data?.message || "Failed to delete product";
              Alert.alert("Error", message);
            } finally {
              setDeletingId(null);
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    
    fetchProducts();
  }, []);

  const handleRefresh = () => {
    fetchProducts();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={styles.loadingText}>Loading Products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Products</Text>
      
      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No products found</Text>
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Text style={styles.addButtonText}>Add Your First Product</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.productCard}>
              <Image 
                source={{ uri: item.images[0] || 'https://via.placeholder.com/80' }} 
                style={styles.productImage} 
              />
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.productPrice}>₹{item.price.toLocaleString()}</Text>
                <Text style={styles.productStock}>Stock: {item.stock}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('EditProduct', { productId: item._id })}
                  style={styles.actionButton}
                >
                  <Icon name="edit" size={20} color="#2196F3" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteProduct(item._id)}
                  style={styles.actionButton}
                  disabled={deletingId === item._id}
                >
                  {deletingId === item._id ? (
                    <ActivityIndicator size="small" color="#f44336" />
                  ) : (
                    <Icon name="delete" size={20} color="#f44336" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Icon name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#f8f9fa' 
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  title: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 16, 
    color: '#333' 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  productCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  productImage: { 
    width: 60, 
    height: 60, 
    borderRadius: 8, 
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  productInfo: { flex: 1 },
  productName: { fontSize: 16, fontWeight: '600', color: '#333' },
  productPrice: { fontSize: 15, color: '#e91e63', fontWeight: '600', marginTop: 4 },
  productStock: { fontSize: 13, color: '#666', marginTop: 2 },
  actions: { flexDirection: 'row' },
  actionButton: { marginLeft: 12, padding: 6 },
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

export default ProductListScreen;
