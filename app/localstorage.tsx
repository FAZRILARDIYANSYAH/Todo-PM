// import { SafeAreaView } from "react-native-safe-area-context";
// import { Text, TextInput, Button, View, StyleSheet } from "react-native";
// import { useState, useEffect } from "react";
// import AsyncStorage from "@react-native-async-storage/async-storage";

// export default function LocalStorage() {
//     const [name, setName] = useState("");
//     const [age, setAge] = useState("");
//     const [kelas, setKelas] = useState("");
//     const [jurusan, setJurusan] = useState("");

//     async function saveData() {
//         const userData = { name, age, kelas, jurusan };
//         await AsyncStorage.setItem("userData", JSON.stringify(userData));
//     }

//     async function deleteData() {
//         await AsyncStorage.removeItem("userData");
//         setName("");
//         setAge("");
//         setKelas("");
//         setJurusan("");
//     }

//     async function getData() {
//         const data = await AsyncStorage.getItem("userData");
//         if (data) {
//             const parsed = JSON.parse(data);
//             setName(parsed.name);
//             setAge(parsed.age);
//             setKelas(parsed.kelas);
//             setJurusan(parsed.jurusan);
//         }
//     }

//     useEffect(() => {
//         getData();
//     }, []);

//     return (
//         <SafeAreaView style={styles.container}>
//             <View style={styles.card}>
//                 <Text style={styles.title}>Data Siswa</Text>

//                 <Text style={styles.label}>Nama</Text>
//                 <TextInput
//                     style={styles.input}
//                     placeholder="Masukkan Nama"
//                     value={name}
//                     onChangeText={setName}
//                 />

//                 <Text style={styles.label}>Umur</Text>
//                 <TextInput
//                     style={styles.input}
//                     placeholder="Masukkan Umur"
//                     value={age}
//                     keyboardType="numeric"
//                     onChangeText={setAge}
//                 />

//                 <Text style={styles.label}>Kelas</Text>
//                 <TextInput
//                     style={styles.input}
//                     placeholder="Masukkan Kelas"
//                     value={kelas}
//                     onChangeText={setKelas}
//                 />

//                 <Text style={styles.label}>Jurusan</Text>
//                 <TextInput
//                     style={styles.input}
//                     placeholder="Masukkan Jurusan"
//                     value={jurusan}
//                     onChangeText={setJurusan}
//                 />

//                 <View style={styles.button}>
//                     <Button title="Simpan Data" onPress={saveData} />
//                 </View>
//                 <View style={styles.button}>
//                     <Button title="Ambil Data" onPress={getData} />
//                 </View>
//                 <View style={styles.button}>
//                     <Button title="Hapus Data" onPress={deleteData} />
//                 </View>
//             </View>
//         </SafeAreaView>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: "#f2f2f2",
//         justifyContent: "center",
//         padding: 16,
//     },
//     card: {
//         backgroundColor: "#ffffff",
//         padding: 20,
//         borderRadius: 12,
//         elevation: 4, // shadow Android
//         shadowColor: "#000", // shadow iOS
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.25,
//         shadowRadius: 4,
//     },
//     title: {
//         fontSize: 20,
//         fontWeight: "bold",
//         textAlign: "center",
//         marginBottom: 16,
//     },
//     label: {
//         marginBottom: 4,
//         fontWeight: "600",
//     },
//     input: {
//         borderWidth: 1,
//         borderColor: "#ccc",
//         borderRadius: 8,
//         paddingHorizontal: 12,
//         paddingVertical: 8,
//         marginBottom: 12,
//         backgroundColor: "#fafafa",
//     },
//     button: {
//         marginTop: 8,
//     },
// });
