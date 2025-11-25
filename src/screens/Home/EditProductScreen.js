import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../context/AuthContext';

export default function EditProductScreen({ route, navigation }) {
  const { productId } = route.params;
  const { userToken } = useAuth();

  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ✅ Categories state
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // 🔹 Fetch categories from profile
 // Replace your fetchCategories with this:
const fetchCategories = async () => {
  try {
    if (!userToken) throw new Error("Not logged in");

    // ✅ Fetch full categories (with _id and name)
    const res = await axios.get('http://192.168.56.1:5000/api/categories');
    const cats = res.data.data || [];
    setCategories(cats); // [{ _id: "...", name: "Electronics" }]

    // Optional: auto-select if only one
    if (cats.length > 0 && !category) {
      setCategory(cats[0]._id);
    }
  } catch (err) {
    console.error('Category fetch error:', err.message);
    setCategories([]);
  } finally {
    setLoadingCategories(false);
  }
};
  // 🔹 Fetch product data
  const fetchProduct = async () => {
    try {
      if (!userToken) throw new Error("Not logged in");

      const response = await axios.get(
        `http://192.168.56.1:5000/api/products/${productId}`,
        { headers: { Authorization: `Bearer ${userToken}` } }
      );

      const product = response.data;
      setProductName(product.name);
      setDescription(product.description || '');
      setPrice(product.price.toString());
      setCategory(product.category || '');
      setStock(product.stock.toString());
    } catch (err) {
      console.error("Fetch product error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to load product. Please try again.");
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId && userToken) {
      fetchCategories();
      fetchProduct();
    }
  }, [productId, userToken]);

  // 🔹 Save product
  const handleSaveProduct = async () => {
  // 🔹 Required field check
  if (!productName.trim() || !price.trim() || !stock.trim()) {
    Alert.alert('Error', 'Please fill all required fields (*)');
    return;
  }

  // 🔹 Parse price and stock safely
  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);

  if (isNaN(priceNum) || priceNum <= 0) {
    Alert.alert("Error", "Please enter a valid price");
    return;
  }

  if (isNaN(stockNum) || stockNum < 0) {
    Alert.alert("Error", "Please enter a valid stock quantity");
    return;
  }

  setSaving(true);

  try {
    if (!userToken) {
      Alert.alert("Error", "User not logged in. Please login again.");
      return;
    }

    await axios.put(
      `http://192.168.56.1:5000/api/products/${productId}`,
      {
        name: productName,
        description,
        price: priceNum,   // ✅ safe value
        category,
        stock: stockNum,   // ✅ safe value
      },
      { headers: { Authorization: `Bearer ${userToken}` } }
    );

    Alert.alert('Success', 'Product updated successfully!', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  } catch (err) {
    console.error("Update error:", err.response?.data || err.message);
    const message = err.response?.data?.message || "Failed to update product";
    Alert.alert('Error', message);
  } finally {
    setSaving(false);
  }
};


  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={styles.loadingText}>Loading Product...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Edit Product</Text>

      <TextInput style={styles.input} placeholder="Product Name *" value={productName} onChangeText={setProductName} maxLength={100} />
      <TextInput style={styles.input} placeholder="Description" value={description} onChangeText={setDescription} multiline numberOfLines={3} maxLength={500} />
      <TextInput style={styles.input} placeholder="Price (₹) *" value={price} onChangeText={setPrice} keyboardType="numeric" maxLength={10} />

      {/* ✅ Category Picker */}
      <View style={styles.pickerContainer}>
        {loadingCategories ? (
          <ActivityIndicator size="small" color="#007BFF" />
        ) : categories.length > 0 ? (
          <>
            <Text style={styles.label}>Select Category *</Text>
            <Picker selectedValue={category} onValueChange={setCategory} style={styles.picker}>
  <Picker.Item label="-- Select Category --" value="" />
  {categories.map((cat) => (
    <Picker.Item key={cat._id} label={cat.name} value={cat._id} /> 
  ))}
</Picker>
          </>
        ) : (
          <Text style={styles.noCategoryText}>No categories found. Please add some in your Profile first.</Text>
        )}
      </View>

      <TextInput style={styles.input} placeholder="Stock Quantity *" value={stock} onChangeText={setStock} keyboardType="numeric" maxLength={6} />

      <TouchableOpacity style={[styles.submitButton, saving && styles.submitButtonDisabled]} onPress={handleSaveProduct} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Save Changes</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  input: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 12, fontSize: 16, borderWidth: 1, borderColor: '#ddd' },
  pickerContainer: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#ddd', padding: 4 },
  picker: { height: 50 },
  label: { paddingLeft: 10, paddingTop: 6, color: '#333', fontWeight: '600' },
  noCategoryText: { color: '#999', fontStyle: 'italic', padding: 10 },
  submitButton: { backgroundColor: '#2196F3', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  submitButtonDisabled: { backgroundColor: '#6c757d' },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
