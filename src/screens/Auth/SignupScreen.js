
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  Button,
  ScrollView,
  Modal,
  FlatList,
  StyleSheet,
} from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";

export default function SignupScreen({ navigation }) {
  const [step, setStep] = useState(1);

  // Step 1 → Basic info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Step 2 → OTP
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState(null);

  // Step 3 → Business info
  const [businessName, setBusinessName] = useState("");
  const [profileImage, setProfileImage] = useState(null);

  // Step 4 → Address
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [nearby, setNearby] = useState("");

  // Step 5 → Categories
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");

  const BASE_URL = "http://192.168.56.1:5000/api/auth";
  // const BASE_URL = "https://e-com-api-xi.vercel.app/api/auth";

  // Fetch categories from backend
 useEffect(() => {
  const fetchCategories = async () => {
    try {
      const res = await fetch("http://192.168.56.1:5000/api/categories");
      const data = await res.json();

      // ✅ Access correct key (data.data)
      const categoryNames = Array.isArray(data.data)
        ? data.data.map((cat) =>
            typeof cat === "string" ? cat : cat.name
          )
        : [];

      setCategories(categoryNames);
    } catch (err) {
      console.error("Category fetch error:", err);
      setCategories(["Electronics", "Fashion", "Grocery", "Home & Kitchen"]);
    } finally {
      setLoadingCategories(false);
    }
  };
  fetchCategories();
}, []);


  // Pick image
  const pickImage = () => {
    launchImageLibrary({ mediaType: "photo", quality: 0.5 }, (res) => {
      if (!res.didCancel && res.assets?.length > 0) {
        setProfileImage(res.assets[0].uri);
      }
    });
  };

  const takePhoto = () => {
    launchCamera({ mediaType: "photo", quality: 0.5 }, (res) => {
      if (!res.didCancel && res.assets?.length > 0) {
        setProfileImage(res.assets[0].uri);
      }
    });
  };

  // Step 1
  const handleSignup = async () => {
    if (!name || !email || !password)
      return Alert.alert("Error", "Please fill all fields");
    try {
      const res = await fetch(`${BASE_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserId(data.userId);
        setStep(2);
        Alert.alert("OTP Sent", "Check your email for the OTP.");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  // Step 2
  const handleVerifyOtp = async () => {
    if (!otp) return Alert.alert("Error", "Enter OTP first");
    try {
      const res = await fetch(`${BASE_URL}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (res.ok) {
        setStep(3);
        Alert.alert("Verified", "Your account has been verified!");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  // Step 5: Complete profile
  const handleSubmit = async () => {
    if (!userId) return Alert.alert("Error", "User ID missing. Retry signup.");
    if (!businessName || !selectedCategory || !address)
      return Alert.alert("Error", "Please fill all required fields");

    try {
      const res = await fetch(`${BASE_URL}/complete-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          businessName,
          businessType: selectedCategory,
          address,
          city,
          pincode,
          nearby,
          profileImage,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", "Business profile completed successfully!");
        navigation.navigate("Login");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => {
        setSelectedCategory(item);
        setModalVisible(false);
      }}
    >
      <Text style={styles.categoryText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ padding: 20, marginTop: 50 }}>
      {/* STEP 1 */}
      {step === 1 && (
        <>
          <Text style={styles.title}>Step 1: Basic Info</Text>
          <TextInput placeholder="Full Name" style={styles.input} value={name} onChangeText={setName} />
          <TextInput placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} />
          <TextInput placeholder="Password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />
          <TouchableOpacity style={styles.navButton} onPress={handleSignup}>
            <Text style={styles.btnText}>Register & Get OTP</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <>
          <Text style={styles.title}>Step 2: OTP Verification</Text>
          <TextInput placeholder="Enter OTP" style={styles.input} keyboardType="number-pad" value={otp} onChangeText={setOtp} />
          <TouchableOpacity style={styles.navButton} onPress={handleVerifyOtp}>
            <Text style={styles.btnText}>Verify OTP</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <>
          <Text style={styles.title}>Step 3: Business Info</Text>
          <TextInput placeholder="Business Name" style={styles.input} value={businessName} onChangeText={setBusinessName} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 10 }}>
            <Button title="Pick Image" onPress={pickImage} />
            <Button title="Take Photo" onPress={takePhoto} />
          </View>
          {profileImage && (
            <Image source={{ uri: profileImage }} style={{ width: 100, height: 100, marginTop: 10, borderRadius: 8 }} />
          )}
          <TouchableOpacity style={styles.navButton} onPress={() => setStep(4)}>
            <Text style={styles.btnText}>Next</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <>
          <Text style={styles.title}>Step 4: Address Info</Text>
          <TextInput placeholder="Address" style={styles.input} value={address} onChangeText={setAddress} />
          <TextInput placeholder="Pincode" style={styles.input} value={pincode} onChangeText={setPincode} />
          <TextInput placeholder="City" style={styles.input} value={city} onChangeText={setCity} />
          <TextInput placeholder="Nearby Landmark" style={styles.input} value={nearby} onChangeText={setNearby} />
          <TouchableOpacity style={styles.navButton} onPress={() => setStep(5)}>
            <Text style={styles.btnText}>Next</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <>
          <Text style={styles.title}>Step 5: Select Business Category</Text>
          <TouchableOpacity style={[styles.input, { justifyContent: "center" }]} onPress={() => setModalVisible(true)}>
            <Text style={{ color: selectedCategory ? "#333" : "#999", fontSize: 16 }}>
              {selectedCategory || "Tap to select a category"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navButton} onPress={handleSubmit}>
            <Text style={styles.btnText}>Submit</Text>
          </TouchableOpacity>
        </>
      )}

      {/* CATEGORY MODAL */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Category</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
          </View>

          {loadingCategories ? (
            <Text style={styles.loadingText}>Loading categories...</Text>
          ) : (
            <FlatList data={categories} keyExtractor={(item) => item} renderItem={renderCategoryItem} />
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginBottom: 15 },
  navButton: { backgroundColor: "#28a745", padding: 15, borderRadius: 8, marginTop: 10 },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  modalContainer: { flex: 1, backgroundColor: "#fff", paddingTop: 50 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  closeButton: { color: "#007BFF", fontSize: 16 },
  loadingText: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#666" },
  categoryItem: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  categoryText: { fontSize: 16, color: "#333" },
});
