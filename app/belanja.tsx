import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
  Animated,
} from 'react-native';
import * as SQLite from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';


const db = SQLite.openDatabaseSync('belanja.db');

// ─── Types ────────────────────────────────────────────────────────────────────
type BelanjaItem = {
  id: number;
  nama: string;
  qty: string;
  checked: number;
};

type ItemCardProps = {
  item: BelanjaItem;
  onToggle: (id: number, checked: number) => void;
  onEdit: (item: BelanjaItem) => void;
  onDelete: (id: number) => void;
  index: number;
};

type EditModalProps = {
  visible: boolean;
  item: BelanjaItem | null;
  onSave: (id: number, nama: string, qty: string) => void;
  onClose: () => void;
};

// ─── Animated Card Component ──────────────────────────────────────────────────
const ItemCard = ({ item, onToggle, onEdit, onDelete, index }: ItemCardProps) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 10,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, tension: 200 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200 }).start();
  };

  const checked = item.checked === 1;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onToggle(item.id, item.checked)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: checked ? '#F8FAFC' : '#fff',
          borderRadius: 18,
          marginBottom: 10,
          paddingVertical: 14,
          paddingRight: 14,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: checked ? 0.02 : 0.05,
          shadowRadius: 8,
          elevation: checked ? 1 : 3,
          borderWidth: 1,
          borderColor: checked ? '#E2E8F0' : '#F1F5F9',
          overflow: 'hidden',
        }}
      >
        {/* Left accent bar */}
        <View
          style={{
            width: 4,
            height: '70%',
            backgroundColor: checked ? '#CBD5E1' : '#22C55E',
            borderRadius: 4,
            marginLeft: 12,
            marginRight: 14,
          }}
        />
        
        {/* Checkbox */}
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 9,
            borderWidth: 2,
            borderColor: '#22C55E',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: checked ? '#22C55E' : '#F0FDF4',
            marginRight: 12,
          }}
        >
          {checked
            ? <Ionicons name="checkmark" size={16} color="#fff" />
            : <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: '#DCFCE7' }} />
          }
        </View>

        {/* Info */}
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontSize: 16,
              fontWeight: '700',
              color: checked ? '#94A3B8' : '#0F172A',
              marginBottom: 4,
              letterSpacing: -0.2,
              textDecorationLine: checked ? 'line-through' : 'none',
            }}
          >
            {item.nama}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="cube-outline" size={13} color="#94A3B8" style={{ marginRight: 4 }} />
            <View
              style={{
                backgroundColor: checked ? '#F8FAFC' : '#F1F5F9',
                borderRadius: 20,
                paddingHorizontal: 8,
                paddingVertical: 2,
                overflow: 'hidden',
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: checked ? '#94A3B8' : '#64748B',
                  fontWeight: '600',
                  textDecorationLine: checked ? 'line-through' : 'none',
                }}
              >
                {item.qty}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={{ flexDirection: 'row', marginLeft: 8 }}>
          <TouchableOpacity
            onPress={() => onEdit(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#EFF6FF',
              marginLeft: 6,
            }}
          >
            <Ionicons name="pencil" size={16} color="#3B82F6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(item.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#FFF1F2',
              marginLeft: 6,
            }}
          >
            <Ionicons name="trash-outline" size={16} color="#F43F5E" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Modal Edit ───────────────────────────────────────────────────────────────
const EditModal = ({ visible, item, onSave, onClose }: EditModalProps) => {
  const [nama, setNama] = useState('');
  const [qty, setQty] = useState('');
  const slideAnim = useRef(new Animated.Value(300)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && item) {
      setNama(item.nama);
      setQty(item.qty);
      Animated.parallel([
        Animated.timing(overlayAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(overlayAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 300, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, item, overlayAnim, slideAnim]);

  const handleSave = () => {
    if (!nama.trim() || !qty.trim()) {
      Alert.alert('Peringatan', 'Nama dan quantity tidak boleh kosong!');
      return;
    }
    if (item) onSave(item.id, nama.trim(), qty.trim());
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.45)',
          justifyContent: 'flex-end',
          opacity: overlayAnim,
        }}
      >
        <TouchableOpacity
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={onClose}
          activeOpacity={1}
        />
        <Animated.View
          style={{
            backgroundColor: '#fff',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 24,
            paddingBottom: Platform.OS === 'ios' ? 36 : 24,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Handle */}
          <View style={{ width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />

          {/* Title */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <Ionicons name="create-outline" size={22} color="#0F172A" style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 }}>
              Edit Barang
            </Text>
          </View>

          <Text style={{ fontSize: 12, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
            Nama Barang
          </Text>
          <TextInput
            value={nama}
            onChangeText={setNama}
            placeholder="Nama barang..."
            placeholderTextColor="#94A3B8"
            autoFocus
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
              color: '#0F172A',
              borderWidth: 1.5,
              borderColor: '#E2E8F0',
              marginBottom: 16,
              fontWeight: '500',
            }}
          />

          <Text style={{ fontSize: 12, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
            Quantity
          </Text>
          <TextInput
            value={qty}
            onChangeText={setQty}
            placeholder="Qty..."
            placeholderTextColor="#94A3B8"
            returnKeyType="done"
            onSubmitEditing={handleSave}
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
              color: '#0F172A',
              borderWidth: 1.5,
              borderColor: '#E2E8F0',
              marginBottom: 16,
              fontWeight: '500',
            }}
          />

          <View style={{ flexDirection: 'row', marginTop: 4 }}>
            <TouchableOpacity
              onPress={onClose}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 14,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                backgroundColor: '#F1F5F9',
                borderWidth: 1.5,
                borderColor: '#E2E8F0',
                marginRight: 12,
              }}
            >
              <Ionicons name="close" size={16} color="#64748B" style={{ marginRight: 6 }} />
              <Text style={{ color: '#64748B', fontWeight: '700', fontSize: 15 }}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={{
                flex: 2,
                paddingVertical: 14,
                borderRadius: 14,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                backgroundColor: '#22C55E',
                shadowColor: '#22C55E',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Simpan</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [namaBarang, setNamaBarang] = useState('');
  const [quantity, setQuantity] = useState('');
  const [items, setItems] = useState<BelanjaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<BelanjaItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const headerAnim = useRef(new Animated.Value(0)).current;

  const loadItems = useCallback(() => {
    setLoading(true);
    const result = db.getAllSync<BelanjaItem>('SELECT * FROM belanja ORDER BY id DESC;');
    setItems(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS belanja (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        nama    TEXT    NOT NULL,
        qty     TEXT    NOT NULL,
        checked INTEGER NOT NULL DEFAULT 0
      );
    `);
    loadItems();
    Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [loadItems, headerAnim]);

  const tambahItem = () => {
    if (!namaBarang.trim()) { Alert.alert('Oops!', 'Nama barang tidak boleh kosong'); return; }
    if (!quantity.trim()) { Alert.alert('Oops!', 'Quantity tidak boleh kosong'); return; }
    db.runSync('INSERT INTO belanja (nama, qty, checked) VALUES (?, ?, 0);', [namaBarang.trim(), quantity.trim()]);
    setNamaBarang('');
    setQuantity('');
    loadItems();
  };

  const toggleCheck = (id: number, currentChecked: number) => {
    db.runSync('UPDATE belanja SET checked = ? WHERE id = ?;', [currentChecked ? 0 : 1, id]);
    loadItems();
  };

  const hapusItem = (id: number) => {
    Alert.alert('Hapus?', 'Barang ini akan dihapus dari daftar belanja.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          db.runSync('DELETE FROM belanja WHERE id = ?;', [id]);
          loadItems();
        },
      },
    ]);
  };

  const openEdit = (item: BelanjaItem) => { setEditItem(item); setModalVisible(true); };
  const saveEdit = (id: number, nama: string, qty: string) => {
    db.runSync('UPDATE belanja SET nama = ?, qty = ? WHERE id = ?;', [nama, qty, id]);
    setModalVisible(false);
    setEditItem(null);
    loadItems();
  };
  const closeModal = () => { setModalVisible(false); setEditItem(null); };

  const totalItem = items.length;
  const sudahBeli = items.filter((i) => i.checked === 1).length;
  const belumBeli = totalItem - sudahBeli;
  const progressPct = totalItem > 0 ? (sudahBeli / totalItem) * 100 : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0FDF4" />

      {/* ── Header ── */}
      <Animated.View
        style={{
          backgroundColor: '#F0FDF4',
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 20,
          borderBottomWidth: 1,
          borderBottomColor: '#DCFCE7',
          opacity: headerAnim,
          transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
        }}
      >
        {/* Top row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <Ionicons name="hand-right-outline" size={14} color="#64748B" style={{ marginRight: 4 }} />
              <Text style={{ fontSize: 14, color: '#64748B', fontWeight: '500' }}>Hai!</Text>
            </View>
            <Text style={{ fontSize: 26, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 }}>Daftar Belanja</Text>
          </View>
          <View
            style={{
              backgroundColor: '#22C55E',
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingVertical: 8,
              alignItems: 'center',
              minWidth: 60,
              shadowColor: '#22C55E',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#fff', lineHeight: 26 }}>{belumBeli}</Text>
            <Text style={{ fontSize: 10, color: '#dcfce7', fontWeight: '600', textAlign: 'center', lineHeight: 13 }}>
              {'item\ntersisa'}
            </Text>
          </View>
        </View>

        {/* Progress */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>Progress Belanja</Text>
          <Text style={{ fontSize: 13, color: '#22C55E', fontWeight: '700' }}>{Math.round(progressPct)}%</Text>
        </View>
        <View style={{ height: 8, backgroundColor: '#DCFCE7', borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
          <View style={{ width: `${progressPct}%`, height: '100%', backgroundColor: '#22C55E', borderRadius: 4 }} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12 }}>
            <Ionicons name="checkmark-circle" size={13} color="#22C55E" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: '#64748B', fontWeight: '500' }}>{sudahBeli} sudah beli</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="time-outline" size={13} color="#F97316" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: '#64748B', fontWeight: '500' }}>{belumBeli} belum beli</Text>
          </View>
        </View>
      </Animated.View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        {/* ── Form ── */}
        <View
          style={{
            margin: 16,
            marginBottom: 8,
            backgroundColor: '#fff',
            borderRadius: 20,
            padding: 18,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 4,
            borderWidth: 1,
            borderColor: '#F1F5F9',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
            <Ionicons name="cart-outline" size={20} color="#22C55E" style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#0F172A' }}>Tambah ke Daftar</Text>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            <View style={{ flex: 2.2 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 }}>
                Nama Barang
              </Text>
              <TextInput
                placeholder="cth: Susu UHT"
                placeholderTextColor="#CBD5E1"
                value={namaBarang}
                onChangeText={setNamaBarang}
                returnKeyType="next"
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 15,
                  color: '#0F172A',
                  borderWidth: 1.5,
                  borderColor: '#E2E8F0',
                  fontWeight: '500',
                }}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 }}>
                Qty
              </Text>
              <TextInput
                placeholder="2 pcs"
                placeholderTextColor="#CBD5E1"
                value={quantity}
                onChangeText={setQuantity}
                returnKeyType="done"
                onSubmitEditing={tambahItem}
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 15,
                  color: '#0F172A',
                  borderWidth: 1.5,
                  borderColor: '#E2E8F0',
                  fontWeight: '500',
                }}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={tambahItem}
            activeOpacity={0.85}
            style={{
              backgroundColor: '#22C55E',
              borderRadius: 14,
              paddingVertical: 14,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              shadowColor: '#22C55E',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
            }}
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: 0.2 }}>Tambah Barang</Text>
          </TouchableOpacity>
        </View>

        {/* ── Section label ── */}
        {items.length > 0 && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 6, marginBottom: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="list-outline" size={15} color="#64748B" style={{ marginRight: 5 }} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Daftar Item
              </Text>
            </View>
            <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 }}>
              <Text style={{ fontSize: 12, color: '#94A3B8', fontWeight: '600' }}>{totalItem} barang</Text>
            </View>
          </View>
        )}

        {/* ── List ── */}
        {loading ? (
          <ActivityIndicator size="large" color="#22C55E" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => (
              <ItemCard
                item={item}
                index={index}
                onToggle={toggleCheck}
                onEdit={openEdit}
                onDelete={hapusItem}
              />
            )}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30, paddingTop: 4 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 30 }}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    backgroundColor: '#F1F5F9',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <Ionicons name="basket-outline" size={36} color="#CBD5E1" />
                </View>
                <Text style={{ fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 6 }}>Daftar masih kosong</Text>
                <Text style={{ fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20 }}>
                  Tambahkan barang belanjaan kamu di atas
                </Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>

      {/* ── Edit Modal ── */}
      <EditModal
        visible={modalVisible}
        item={editItem}
        onSave={saveEdit}
        onClose={closeModal}
      />
    </SafeAreaView>
  );
}