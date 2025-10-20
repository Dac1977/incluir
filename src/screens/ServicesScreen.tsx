import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Paciente } from '../types';
import { validarUbicacionPaciente } from '../services/validation.service';

// Tipo para los servicios
interface Service {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  amount: number;
  paciente?: Paciente;
}

export function ServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [validatingLocation, setValidatingLocation] = useState<string | null>(null);

  // Datos de ejemplo (luego vendrán del backend)
  const mockServices: Service[] = [
  {
    id: '1',
    title: 'Consulta médica general',
    description: 'Consulta de medicina general con el Dr. Pérez',
    status: 'pending',
    date: '2024-01-15',
    amount: 50000,
    paciente: {
      id: 'pac1',
      nombre: 'Juan',
      apellido: 'Pérez',
      cedula: '12345678',  // Added required field
      telefono: '3001234567',  // Added required field
      email: 'juan.perez@example.com',  // Added required field
      createdAt: new Date().toISOString(),  // Added required field
      updatedAt: new Date().toISOString(),  // Added required field
      ubicacion: {
        lat: 4.7109,
        lng: -74.0721
      }
    }
  },
  {
    id: '2',
    title: 'Examen de laboratorio',
    description: 'Perfil lipídico completo',
    status: 'approved',
    date: '2024-01-10',
    amount: 120000,
    paciente: {
      id: 'pac2',
      nombre: 'María',
      apellido: 'Gómez',
      cedula: '87654321',
      telefono: '3109876543',
      email: 'maria.gomez@example.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ubicacion: {
        lat: 4.7119,
        lng: -74.0722
      }
    }
  },
  {
    id: '3',
    title: 'Terapia física',
    description: 'Sesión de rehabilitación',
    status: 'rejected',
    date: '2024-01-08',
    amount: 80000,
    paciente: {
      id: 'pac3',
      nombre: 'Carlos',
      apellido: 'Rodríguez',
      cedula: '11223344',
      telefono: '3201234567',
      email: 'carlos.rodriguez@example.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ubicacion: {
        lat: 4.7129,
        lng: -74.0731
      }
    }
  }
];
  // const mockServices: Service[] = [
  //   {
  //   id: '1',
  //   title: 'Consulta médica general',
  //   description: 'Consulta de medicina general con el Dr. Pérez',
  //   status: 'pending',
  //   date: '2024-01-15',
  //   amount: 50000,
  //   paciente: {
  //     id: 'pac1',
  //     nombre: 'Juan',
  //     apellido: 'Pérez',
  //     // Add other required fields from Paciente interface
  //     ubicacion: {
  //       lat: 4.7109,  // Example coordinates (Bogotá, Colombia)
  //       lng: -74.0721
  //     }
  //   }
  // },
  //   {
  //     id: '2',
  //     title: 'Examen de laboratorio',
  //     description: 'Perfil lipídico completo',
  //     status: 'approved',
  //     date: '2024-01-10',
  //     amount: 120000,
  //   },
  //   {
  //     id: '3',
  //     title: 'Terapia física',
  //     description: 'Sesión de rehabilitación',
  //     status: 'rejected',
  //     date: '2024-01-08',
  //     amount: 80000,
  //   },
  // ];

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setServices(mockServices);
      setLoading(false);
    }, 1000);
  }, []);

 const handleApprove = async (serviceId: string) => {
  const service = services.find(s => s.id === serviceId);
  
  if (!service?.paciente?.ubicacion) {
    Alert.alert('Error', 'No se pudo validar la ubicación del paciente');
    return;
  }

  try {
    setValidatingLocation(serviceId);
    
    // Validar ubicación antes de aprobar
    const resultado = await validarUbicacionPaciente(service.paciente);
    
    if (!resultado.valido) {
      // Mostrar mensaje de error si la ubicación no es válida
      Alert.alert('Ubicación no válida', resultado.mensaje || 'No estás en la ubicación correcta');
      return;
    }
    
    // Si la validación es exitosa, mostrar confirmación
    Alert.alert(
      'Ubicación validada',
      '¡Estás en la ubicación correcta! ¿Deseas aprobar este servicio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Aprobar', 
          onPress: () => {
            setServices(prev => prev.map(s => 
              s.id === serviceId ? { ...s, status: 'approved' } : s
            ));
            Alert.alert('Éxito', 'Servicio aprobado correctamente');
          }
        },
      ]
    );
  } catch (error) {
    console.error('Error validando ubicación:', error);
    Alert.alert('Error', 'No se pudo validar la ubicación. Por favor, inténtalo de nuevo.');
  } finally {
    setValidatingLocation(null);
  }
};

  const handleReject = (serviceId: string) => {
    Alert.alert(
      'Rechazar servicio',
      '¿Estás seguro de rechazar este servicio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Rechazar', 
          style: 'destructive',
          onPress: () => {
            setServices(prev => prev.map(s => 
              s.id === serviceId ? { ...s, status: 'rejected' } : s
            ));
            Alert.alert('Servicio rechazado');
          }
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'approved': return '#10b981';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'approved': return 'Aprobado';
      case 'rejected': return 'Rechazado';
      default: return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Cargando servicios...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Gestión de Servicios</Text>
      <Text style={styles.subtitle}>Valida las prestaciones pendientes</Text>

      {services.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay servicios pendientes</Text>
        </View>
      ) : (
        services.map((service) => (
          <View key={service.id} style={styles.serviceCard}>
            <View style={styles.serviceHeader}>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(service.status) }]}>
                <Text style={styles.statusText}>{getStatusText(service.status)}</Text>
              </View>
            </View>
            
            <Text style={styles.serviceDescription}>{service.description}</Text>
            
            <View style={styles.serviceDetails}>
              <Text style={styles.serviceDate}>Fecha: {service.date}</Text>
              <Text style={styles.serviceAmount}>${service.amount.toLocaleString()}</Text>
            </View>

            {service.status === 'pending' && (
              <View style={styles.actionsContainer}>
                {validatingLocation === service.id ? (
                  <View style={[styles.actionButton, styles.approveButton, styles.loadingButton]}>
                    <ActivityIndicator color="#fff" />
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => handleApprove(service.id)}
                    disabled={!!validatingLocation}
                  >
                    <Text style={styles.actionButtonText}>Validar y Aprobar</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => handleReject(service.id)}
                  disabled={!!validatingLocation}
                >
                  <Text style={styles.actionButtonText}>Rechazar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      )}

      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Agregar Nuevo Servicio</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#64748b',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  serviceCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    color: '#1e293b',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: 10,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  serviceDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 20,
  },
  serviceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceDate: {
    fontSize: 14,
    color: '#94a3b8',
  },
  serviceAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginHorizontal: 5,
    minWidth: 120,
    alignItems: 'center',
  },
  loadingButton: {
    justifyContent: 'center',
    minWidth: 120,
    paddingVertical: 10,
    marginHorizontal: 5,
  },
  approveButton: {
    backgroundColor: '#10b981',
  },
  rejectButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  addButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});