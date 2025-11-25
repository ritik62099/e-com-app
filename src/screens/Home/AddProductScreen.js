// src/screens/Home/AddProductScreen.js
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
  ScrollView, ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../context/AuthContext'; // ✅ Import AuthContext

const AddProductScreen = ({ navigation, route }) => {
  const { userToken } = useAuth(); // ✅ Get token from context
  const API_BASE = 'http://192.168.56.1:5000';
  const editingProduct = route.params?.product || null;

  const [productName, setProductName] = useState(editingProduct?.name || '');
  const [description, setDescription] = useState(editingProduct?.description || '');
  const [price, setPrice] = useState(editingProduct?.price?.toString() || '');
  const [category, setCategory] = useState(editingProduct?.category || '');
  const [stock, setStock] = useState(editingProduct?.stock?.toString() || '');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const fetchBusinessCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/profile/business`, {
        headers: { Authorization: `Bearer ${userToken}` }, // ✅ use AuthContext token
      });

      const data = res.data;
      if (Array.isArray(data.businessType) && data.businessType.length) {
        setCategories(data.businessType);
        if (!category) setCategory(data.businessType[0]);
      } else if (data.businessType) {
        setCategories([data.businessType]);
        if (!category) setCategory(data.businessType);
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.error('Category fetch error:', err.message);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchBusinessCategories();
  }, []);

  const handleSubmit = async () => {
    if (!productName.trim() || !price.trim() || !stock.trim() || !category.trim()) {
      Alert.alert('Error', 'Please fill all required fields (*)');
      return;
    }

    if (isNaN(price) || parseFloat(price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    if (isNaN(stock) || parseInt(stock) < 0) {
      Alert.alert('Error', 'Please enter a valid stock quantity');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: productName,
        description,
        price: parseFloat(price),
        category,
        stock: parseInt(stock),
      };

      if (editingProduct) {
        await axios.put(`${API_BASE}/api/products/${editingProduct._id}`, payload, {
          headers: { Authorization: `Bearer ${userToken}` }, // ✅ use AuthContext token
        });
        Alert.alert('Success', 'Product updated successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await axios.post(`${API_BASE}/api/products`, payload, {
          headers: { Authorization: `Bearer ${userToken}` }, // ✅ use AuthContext token
        });
        Alert.alert('Success', 'Product added successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) {
      console.error('Product submit error:', err.response?.data || err.message);
      const message = err.response?.data?.message || 'Failed to submit product.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = () => {
    Alert.alert('Image Upload', 'Image upload will be added in the next version.');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{editingProduct ? 'Edit Product' : 'Add New Product'}</Text>

      <TextInput
        style={styles.input}
        placeholder="Product Name *"
        value={productName}
        onChangeText={setProductName}
      />

      <TextInput
        style={styles.input}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
      />

      <TextInput
        style={styles.input}
        placeholder="Price (₹) *"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <View style={styles.pickerContainer}>
        {loadingCategories ? (
          <ActivityIndicator size="small" color="#007BFF" />
        ) : categories.length > 0 ? (
          <>
            <Text style={styles.label}>Select Category *</Text>
            <Picker
              selectedValue={category}
              onValueChange={(itemValue) => setCategory(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="-- Select Category --" value="" />
              {categories.map((cat, index) => (
                <Picker.Item key={index} label={cat} value={cat} />
              ))}
            </Picker>
          </>
        ) : (
          <Text style={styles.noCategoryText}>
            No categories found. Please add some in your Profile first.
          </Text>
        )}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Stock Quantity *"
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
        <Icon name="photo-camera" size={24} color="#555" />
        <Text style={styles.imageButtonText}>Upload Product Image (Coming Soon)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>{editingProduct ? 'Update Product' : 'Add Product'}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  pickerContainer: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#ddd', padding: 4 },
  picker: { height: 50 },
  label: { paddingLeft: 10, paddingTop: 6, color: '#333', fontWeight: '600' },
  noCategoryText: { color: '#999', fontStyle: 'italic', padding: 10 },
  imageButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', padding: 14, borderRadius: 10,
    marginBottom: 20, borderWidth: 1, borderColor: '#ddd',
  },
  imageButtonText: { marginLeft: 10, fontSize: 16, color: '#555' },
  submitButton: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 10, alignItems: 'center' },
  submitButtonDisabled: { backgroundColor: '#6c757d' },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});

export default AddProductScreen;
