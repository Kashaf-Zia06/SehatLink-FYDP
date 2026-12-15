import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text,
} from 'react-native';

interface Props {
  placeholder?: string;
  value?: string;
  onSubmit: (query: string) => void;
  onChangeText?: (text: string) => void;
  autoFocus?: boolean;
}

export default function SearchBar({
  placeholder = 'Search hospitals, doctors or services',
  value,
  onSubmit,
  onChangeText,
  autoFocus = false,
}: Props) {
  const [text, setText] = useState(value ?? '');

  const handleChange = (val: string) => {
    setText(val);
    onChangeText?.(val);
  };

  const handleSubmit = () => {
    if (text.trim()) onSubmit(text.trim());
  };

  return (
    <View style={styles.container}>
      {/* Search icon — plain text fallback since @expo/vector-icons needs dev build */}
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        value={text}
        onChangeText={handleChange}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {text.length > 0 && (
        <TouchableOpacity
          onPress={handleSubmit}
          style={styles.searchBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A2E',
    padding: 0,
  },
  searchBtn: {
    backgroundColor: '#0D6EFD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
  },
  searchBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
});
