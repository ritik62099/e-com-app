// src/components/AppHeader.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const AppHeader = ({ 
  businessName = "Business Name", 
  onNotificationPress,
  onProfilePress 
}) => {
  return (
    <View style={styles.headerContainer}>
      {/* Left: Business Name */}
      <Text style={styles.businessName} numberOfLines={1} ellipsizeMode="tail">
        {businessName}
      </Text>

      {/* Right: Icons */}
      <View style={styles.rightSection}>
        <TouchableOpacity onPress={onNotificationPress} style={styles.iconButton}>
          <Icon name="notifications" size={22} color="#333" />
        </TouchableOpacity>

        <TouchableOpacity onPress={onProfilePress} style={styles.iconButton}>
          <Icon name="account-circle" size={24} color="#333" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ffffffff',
    // Full width — no margin, no borderRadius
    width: '100%', 
  },
  businessName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#212121',
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 16,
    padding: 4,
  },
});

export default AppHeader;