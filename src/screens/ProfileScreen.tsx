import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Modal, Dimensions } from 'react-native';
import { logout } from '../services/auth.service';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function ProfileScreen({ navigation }: any) {
  const [userInfo, setUserInfo] = useState({
    name: 'Usuario',
    email: 'usuario@ejemplo.com',
    memberSince: 'Fecha desconocida',
    servicesCount: 0,
    approvedServices: 0,
  });
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem('@user');
        if (userData) {
          const user = JSON.parse(userData);
          setUserInfo(prev => ({
            ...prev,
            name: user.nombre || 'Usuario',
            email: user.email || 'usuario@ejemplo.com',
          }));
        }
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = async () => {
    console.log('Botón de logout presionado');
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión', 
          style: 'destructive',
          onPress: async () => {
            console.log('Usuario confirmó cierre de sesión');
            try {
              console.log('Ejecutando logout()...');
              await logout();
              console.log('Logout completado, navegando a Login...');
              navigation.replace('Login');
            } catch (error) {
              console.error('Error al cerrar sesión:', error);
              Alert.alert('Error', 'No se pudo cerrar sesión correctamente');
            }
          }
        },
      ]
    );
  };

  const handleLogoutPress = () => {
    setLogoutModalVisible(true);
  };
  
  const handleLogoutConfirm = async () => {
    try {
      console.log('Ejecutando logout()...');
      await logout();
      console.log('Logout completado, navegando a Login...');
      setLogoutModalVisible(false);
      navigation.replace('Login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      Alert.alert('Error', 'No se pudo cerrar sesión correctamente');
      setLogoutModalVisible(false);
    }
  };
  
  const handleLogoutCancel = () => {
    setLogoutModalVisible(false);
  };

  const menuItems = [
    {
      title: 'Editar Perfil',
      icon: '👤',
      onPress: () => Alert.alert('Próximamente', 'Edición de perfil en desarrollo'),
    },
    {
      title: 'Historial de Servicios',
      icon: '📋',
      onPress: () => Alert.alert('Próximamente', 'Historial en desarrollo'),
    },
    {
      title: 'Configuración',
      icon: '⚙️',
      onPress: () => Alert.alert('Próximamente', 'Configuración en desarrollo'),
    },
    {
      title: 'Ayuda y Soporte',
      icon: '❓',
      onPress: () => Alert.alert('Próximamente', 'Ayuda en desarrollo'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header con información del usuario */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {userInfo.name.split(' ').map(n => n[0]).join('')}
          </Text>
        </View>
        <Text style={styles.userName}>{userInfo.name}</Text>
        <Text style={styles.userEmail}>{userInfo.email}</Text>
        <Text style={styles.memberSince}>Miembro desde {userInfo.memberSince}</Text>
      </View>

      {/* Estadísticas */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{userInfo.servicesCount}</Text>
          <Text style={styles.statLabel}>Total Servicios</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{userInfo.approvedServices}</Text>
          <Text style={styles.statLabel}>Aprobados</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{userInfo.servicesCount - userInfo.approvedServices}</Text>
          <Text style={styles.statLabel}>Pendientes</Text>
        </View>
      </View>

      {/* Menú de opciones */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Botón de cerrar sesión */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutPress}>
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      {/* Versión de la app */}
      <Text style={styles.versionText}>Versión 1.0.0</Text>
      {/* Modal de confirmación de logout */}
<Modal
  animationType="slide"
  transparent={true}
  visible={logoutModalVisible}
  onRequestClose={handleLogoutCancel}
>
  <View style={styles.modalContainer}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Cerrar Sesión</Text>
      <Text style={styles.modalText}>
        ¿Estás seguro de que quieres cerrar sesión?
      </Text>
      <View style={styles.modalButtons}>
        <TouchableOpacity style={styles.modalButton} onPress={handleLogoutConfirm}>
          <Text style={styles.modalButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.modalButton} onPress={handleLogoutCancel}>
          <Text style={styles.modalButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
    </ScrollView>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: 'white',
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 8,
  },
  memberSince: {
    fontSize: 14,
    color: '#94a3b8',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  menuContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  menuArrow: {
    fontSize: 20,
    color: '#cbd5e1',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  versionText: {
    textAlign: 'center',
    color: '#cbd5e1',
    fontSize: 12,
    marginBottom: 20,
  },
  // Estilos para el modal
modalContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
},
modalContent: {
  backgroundColor: 'white',
  borderRadius: 20,
  padding: 35,
  alignItems: 'center',
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 5,
  width: Dimensions.get('window').width * 0.8,
},
modalTitle: {
  fontSize: 24,
  fontWeight: 'bold',
  marginBottom: 15,
  textAlign: 'center',
  color: '#1e293b',
},
modalText: {
  fontSize: 18,
  marginBottom: 30,
  textAlign: 'center',
  color: '#64748b',
},
modalButtons: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  width: '100%',
},
modalButton: {
  backgroundColor: '#ef4444',
  paddingVertical: 12,
  paddingHorizontal: 25,
  borderRadius: 25,
  marginHorizontal: 10,
  minWidth: 100,
  alignItems: 'center',
},
modalButtonText: {
  color: 'white',
  fontSize: 16,
  fontWeight: 'bold',
},
});