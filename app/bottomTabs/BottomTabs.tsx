import React, { useState, useRef } from 'react';
import { View, TouchableOpacity, Text, Animated, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Moon, Chrome as Home, Book,Compass, Radio, Headphones, MoreHorizontal, Library } from 'lucide-react-native';

const BottomTabs = () => {
  const router = useRouter();
  const pathname = usePathname(); // Get current path to track active tab
  const [expanded, setExpanded] = useState(false);
  const heightAnim = useRef(new Animated.Value(60)).current;

  const toggleExpand = () => {
    setExpanded(!expanded);
    Animated.timing(heightAnim, {
      toValue: expanded ? 60 : 120,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const go = (path: string) => {
    router.push(path);
  };

  return (
    <Animated.View style={[styles.tabBar, { height: heightAnim }]}>
      <View style={styles.row}>
        <TabBtn
          icon={<Home />}
          label="الرئيسية"
          onPress={() => go('/')}
          active={pathname === '/'}
        />
        <TabBtn
          icon={<Moon />}
          label="التهجد"
          onPress={() => go('/tahajjud')}
          active={pathname === '/tahajjud'}
        />
        <TabBtn
          icon={<Book />}
          label="القرآن"
          onPress={() => go('/quran')}
          active={pathname === '/quran'}
        />
        <TabBtn
          icon={<Headphones />}
          label="الاستماع"
          onPress={() => go('/quran-audio')}
          active={pathname === '/quran-audio'}
        />
        <TabBtn
          icon={<MoreHorizontal />}
          label="المزيد"
          onPress={toggleExpand}
          active={false}
        />
      </View>

      {expanded && (
        <View style={styles.row}>
            <TabBtn
            icon={<Compass />}
            label="القبلة"
            onPress={() => go('/qiblah')}
            active={pathname === '/qiblah'}
          />
          <TabBtn
            icon={<Radio />}
            label="الذكر"
            onPress={() => go('/dhikr')}
            active={pathname === '/dhikr'}
          />
          <TabBtn
            icon={<Library />}
            label="كتب"
            onPress={() => go('/books')}
            active={pathname === '/books'}
          />
        </View>
      )}
    </Animated.View>
  );
};

const TabBtn = ({ icon, label, onPress, active }: any) => (
  <TouchableOpacity style={styles.btn} onPress={onPress}>
    {React.cloneElement(icon, { color: active ? '#10B981' : '#fff' })}
    <Text style={[styles.label, { color: active ? '#10B981' : '#fff' }]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1F2937',
    paddingHorizontal: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#111827',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#fff',
    marginTop: 2,
  },
});

export default BottomTabs;
