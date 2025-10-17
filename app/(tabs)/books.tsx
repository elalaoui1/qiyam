import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, Image, TouchableOpacity } from 'react-native';

type Book = {
  id: string;
  title: string;
  image: string;
};

const booksData: Book[] = [
    { id: '1', title: 'رياض الصالحين', image: 'https://plus.unsplash.com/premium_photo-1679673678962-63b1e51ed042?q=80&w=1516&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: '2', title: 'زاد المعاد', image: 'https://images.unsplash.com/photo-1623314473757-006147a3daab?q=80&w=1527&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: '3', title: 'البداية والنهاية', image: 'https://plus.unsplash.com/premium_photo-1679671812163-63ed56edaa62?q=80&w=1410&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: '4', title: 'مختصر صحيح البخاري', image: 'https://plus.unsplash.com/premium_photo-1679673044282-7035c2ae3de4?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: '5', title: 'تفسير ابن كثير', image: 'https://plus.unsplash.com/premium_photo-1679673678962-63b1e51ed042?q=80&w=1516&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: '6', title: 'الشمائل المحمدية', image: 'https://images.unsplash.com/photo-1623314473757-006147a3daab?q=80&w=1527&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
  ];
  
  
const BooksScreen = () => {
  const [search, setSearch] = useState('');

  const filteredBooks = booksData.filter(book =>
    book.title.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }: { item: Book }) => (
    <TouchableOpacity style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <Text style={styles.title}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Image source={require('@/assets/books.png')} style={styles.headerImage} />
        <View style={styles.content}>
      <TextInput
        placeholder="ابحث عن كتاب..."
        placeholderTextColor="#ccc"
        value={search}
        onChangeText={setSearch}
        style={styles.searchInput}
      />

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Dark background
    // padding: 16,
  },
content: {
    padding: 16,
    flex: 1,
    backgroundColor: '#111827',
    marginTop: -40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    justifyContent: 'center',
    },
  headerImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  headerText: {
    position: 'absolute',
    top: 160,
    left: 20,
    color: '#C0C0C0',
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchInput: {
  backgroundColor: '#1F2937',
    borderRadius: 10,
    padding: 12,
    color: '#F3F4F6',
    marginBottom: 16,
    textAlign: 'right',
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#1F2937', // Card dark color
    borderRadius: 12,
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)', // Green border with opacity
  },
  image: {
    width: 130,
    height: 160,
    borderRadius: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
    color: '#fff',
  },
});

export default BooksScreen;
