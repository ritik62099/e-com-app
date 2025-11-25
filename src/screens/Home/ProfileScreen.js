import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';

const ProfileScreen = ({ navigation }) => {
  const { logout } = useAuth();

  const [user, setUser] = useState({ name: '', email: '' });
  const [businessProfile, setBusinessProfile] = useState({
    businessName: '',
    businessTypeIds: [],
    address: '',
    city: '',
    pincode: '',
    nearby: '',
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const API_BASE = 'http://10.200.70.11:5000';

  // ✅ Single function to load both categories and profile in correct order
  const loadProfileAndCategories = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No token');
      }

      // Step 1: Fetch categories
      const catRes = await axios.get(`${API_BASE}/api/categories`);
      const categoryList = Array.isArray(catRes.data.data) ? catRes.data.data : [];
      setCategories(categoryList);

      // Step 2: Fetch profile
      const profileRes = await axios.get(`${API_BASE}/api/profile/business`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = profileRes.data;

      setUser({
        name: data.name || '',
        email: data.email || '',
      });

      // ✅ Map category NAMES → IDs using the freshly fetched categoryList (not state!)
      const selectedIds = [];
      if (Array.isArray(data.businessType)) {
        data.businessType.forEach(catName => {
          const cat = categoryList.find(c => c.name === catName);
          if (cat) selectedIds.push(cat._id);
        });
      }

      setBusinessProfile({
        businessName: data.businessName || '',
        businessTypeIds: selectedIds,
        address: data.address || '',
        city: data.city || '',
        pincode: data.pincode || '',
        nearby: data.nearby || '',
      });
    } catch (err) {
      console.error('Load error:', err);
      Alert.alert('Error', 'Failed to load profile.');
      await logout();
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadProfileAndCategories();
    }, [])
  );

  const toggleCategory = (categoryId) => {
    setBusinessProfile((prev) => {
      const isSelected = prev.businessTypeIds.includes(categoryId);
      const newIds = isSelected
        ? prev.businessTypeIds.filter((id) => id !== categoryId)
        : [...prev.businessTypeIds, categoryId];
      return { ...prev, businessTypeIds: newIds };
    });
  };

  const handleUpdateProfile = async () => {
    if (!user.name.trim() || !businessProfile.businessName.trim()) {
      Alert.alert('Error', 'Please fill required fields: Name and Business Name');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('Not logged in');

      await axios.put(
        `${API_BASE}/api/profile/business`,
        {
          name: user.name,
          businessName: businessProfile.businessName,
          businessType: businessProfile.businessTypeIds,
          address: businessProfile.address,
          city: businessProfile.city,
          pincode: businessProfile.pincode,
          nearby: businessProfile.nearby,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Profile updated successfully!');
      // ✅ Reload to reflect changes
      await loadProfileAndCategories();
    } catch (err) {
      console.error('Update error:', err.response?.data || err.message);
      const message = err.response?.data?.message || 'Failed to update profile';
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  };

  const getSelectedCategoryNames = () => {
    return businessProfile.businessTypeIds
      .map((id) => categories.find((cat) => cat._id === id)?.name)
      .filter(Boolean);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Profile</Text>

      <TextInput
        style={styles.input}
        value={user.name}
        onChangeText={(text) => setUser({ ...user, name: text })}
        placeholder="Full Name *"
      />
      <TextInput
        style={styles.input}
        value={user.email}
        editable={false}
        placeholder="Email"
      />

      <Text style={styles.sectionHeader}>Business Details</Text>

      <TextInput
        style={styles.input}
        value={businessProfile.businessName}
        onChangeText={(text) =>
          setBusinessProfile({ ...businessProfile, businessName: text })
        }
        placeholder="Business Name *"
      />

      <TouchableOpacity
        style={[styles.input, { justifyContent: 'center' }]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={{ color: businessProfile.businessTypeIds.length ? '#333' : '#999' }}>
          {getSelectedCategoryNames().length
            ? getSelectedCategoryNames().join(', ')
            : 'Tap to select categories'}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={businessProfile.address}
        onChangeText={(text) =>
          setBusinessProfile({ ...businessProfile, address: text })
        }
        placeholder="Address"
      />

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          value={businessProfile.city}
          onChangeText={(text) =>
            setBusinessProfile({ ...businessProfile, city: text })
          }
          placeholder="City"
        />
        <TextInput
          style={[styles.input, { flex: 1, marginLeft: 8 }]}
          value={businessProfile.pincode}
          onChangeText={(text) =>
            setBusinessProfile({ ...businessProfile, pincode: text })
          }
          placeholder="Pincode"
          keyboardType="numeric"
        />
      </View>

      <TextInput
        style={styles.input}
        value={businessProfile.nearby}
        onChangeText={(text) =>
          setBusinessProfile({ ...businessProfile, nearby: text })
        }
        placeholder="Nearby Landmark"
      />

      <TouchableOpacity
        style={[styles.updateButton, saving && styles.updateButtonDisabled]}
        onPress={handleUpdateProfile}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.updateButtonText}>Update Profile</Text>
        )}
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Business Categories</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButton}>Done</Text>
            </TouchableOpacity>
          </View>

          {categories.length === 0 ? (
            <View style={styles.center}>
              <Text>No categories available.</Text>
            </View>
          ) : (
            <FlatList
              data={categories}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => {
                const selected = businessProfile.businessTypeIds.includes(item._id);
                return (
                  <TouchableOpacity
                    style={[styles.categoryItem, selected && styles.selectedCategory]}
                    onPress={() => toggleCategory(item._id)}
                  >
                    <Text style={{ fontSize: 16, color: selected ? '#fff' : '#333' }}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </Modal>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={async () => {
          Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Yes', onPress: logout }
            ]
          );
        }}
      >
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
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
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  row: { flexDirection: 'row' },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 12,
    color: '#333',
  },
  updateButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  updateButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  closeButton: { color: '#007BFF', fontSize: 16 },
  categoryItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedCategory: { backgroundColor: '#007BFF' },
});

export default ProfileScreen;