import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const dhikrList = [
  { id: '1', text: 'سُبْحَانَ اللَّهِ', translation: 'Glory be to Allah' },
  { id: '2', text: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah' },
  { id: '3', text: 'اللَّهُ أَكْبَرُ', translation: 'Allah is Greater' },
];

export default function DhikrScreen() {
  const [selectedDhikr, setSelectedDhikr] = useState(dhikrList[0]);
  const [counts, setCounts] = useState({});

  useEffect(() => {
    loadCounts();
  }, []);

  const loadCounts = async () => {
    try {
      const savedCounts = await AsyncStorage.getItem('dhikrCounts');
      if (savedCounts) {
        setCounts(JSON.parse(savedCounts));
      }
    } catch (error) {
      console.error('Error loading counts:', error);
    }
  };

  const saveCounts = async (newCounts) => {
    try {
      await AsyncStorage.setItem('dhikrCounts', JSON.stringify(newCounts));
    } catch (error) {
      console.error('Error saving counts:', error);
    }
  };

  const handleDhikrSelect = (dhikr) => {
    setSelectedDhikr(dhikr);
  };

  const handleCount = () => {
    const newCounts = {
      ...counts,
      [selectedDhikr.id]: (counts[selectedDhikr.id] || 0) + 1,
    };
    setCounts(newCounts);
    saveCounts(newCounts);
  };

  const resetCount = () => {
    const newCounts = {
      ...counts,
      [selectedDhikr.id]: 0,
    };
    setCounts(newCounts);
    saveCounts(newCounts);
  };

  return (
    <View style={styles.container}>
      <View style={styles.dhikrSelector}>
        {dhikrList.map((dhikr) => (
          <TouchableOpacity
            key={dhikr.id}
            style={[
              styles.dhikrOption,
              selectedDhikr.id === dhikr.id && styles.selectedDhikr,
            ]}
            onPress={() => handleDhikrSelect(dhikr)}>
            <Text style={[
              styles.dhikrOptionText,
              selectedDhikr.id === dhikr.id && styles.selectedDhikrText
            ]}>{dhikr.text}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.counterContainer}>
        <Text style={styles.arabicText}>{selectedDhikr.text}</Text>
        <Text style={styles.translationText}>{selectedDhikr.translation}</Text>
        <Text style={styles.countText}>{counts[selectedDhikr.id] || 0}</Text>
        
        <TouchableOpacity style={styles.countButton} onPress={handleCount}>
          <Text style={styles.countButtonText}>اضغط للعد</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={resetCount}>
          <Text style={styles.resetButtonText}>إعادة تعيين</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 20,
  },
  dhikrSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingVertical: 30,
  },
  dhikrOption: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
  },
  selectedDhikr: {
    backgroundColor: '#065F46',
    borderColor: '#10B981',
  },
  dhikrOptionText: {
    fontFamily: 'Cairo-Bold',
    fontSize: 16,
    color: '#F3F4F6',
  },
  selectedDhikrText: {
    color: '#FFFFFF',
  },
  counterContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arabicText: {
    fontFamily: 'Amiri-Bold',
    fontSize: 36,
    color: '#F3F4F6',
    marginBottom: 10,
  },
  translationText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 18,
    color: '#9CA3AF',
    marginBottom: 30,
  },
  countText: {
    fontFamily: 'Cairo-Bold',
    fontSize: 72,
    color: '#F3F4F6',
    marginBottom: 30,
  },
  countButton: {
    backgroundColor: '#065F46',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 15,
    marginBottom: 20,
  },
  countButtonText: {
    fontFamily: 'Cairo-Bold',
    fontSize: 18,
    color: '#FFFFFF',
  },
  resetButton: {
    padding: 10,
  },
  resetButtonText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#9CA3AF',
  },
});