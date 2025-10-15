import React, { useState, useEffect } from 'react';
import { 
  View, 
  TextInput, 
  Alert, 
  TouchableOpacity, 
  Text, 
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { login } from '../services/auth.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginSchema, LoginFormData } from '../schemas/auth.schema';

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  // Verificar si el usuario ya está autenticado
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await AsyncStorage.getItem('@user');
        const token = await AsyncStorage.getItem('@auth_token');
        
        if (user && token) {
          navigation.replace('Main');
        }
      } catch (error) {
        console.error('Error al verificar autenticación:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  // const handleLogin = async () => {
  //   // Validación básica
  //   if (!email || !password) {
  //     Alert.alert('Error', 'Por favor ingresa email y contraseña');
  //     return;
  //   }

  //   setLoading(true);

  //   try {
  //     const { user, token } = await login({ email, password });
      
  //     // Guardar usuario y token en el almacenamiento local
  //     await AsyncStorage.setItem('@user', JSON.stringify(user));
  //     await AsyncStorage.setItem('@auth_token', token);
      
  //     // Navegar a la pantalla principal después de un inicio de sesión exitoso
  //     navigation.replace('Main');
      
  //   } catch (error: any) {
  //     Alert.alert(
  //       'Error de autenticación', 
  //       error.message || 'Ocurrió un error al iniciar sesión. Por favor, inténtalo de nuevo.'
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleLogin = async () => {
    try {
      // Limpiar errores anteriores
      setErrors({});
      
      // Crear objeto con los datos del formulario
      const formData: LoginFormData = {
        email: email.trim(),
        password
      };
      
      // Validar con Zod
      const validatedData = loginSchema.parse(formData);
      
      setLoading(true);
      
      // Si la validación pasa, proceder con el login
      const { user, token } = await login({ email: validatedData.email, password: validatedData.password });
      
      // Guardar usuario y token en el almacenamiento local
      await AsyncStorage.setItem('@user', JSON.stringify(user));
      await AsyncStorage.setItem('@auth_token', token);
      
      // Navegar a la pantalla principal después de un inicio de sesión exitoso
      navigation.replace('Main');
      
    } catch (error: any) {
      if (error.name === 'ZodError') {
        // Manejar errores de validación de Zod
        const validationErrors: Partial<LoginFormData> = {};
        error.errors.forEach((err: any) => {
          const path = err.path[0] as keyof LoginFormData;
          validationErrors[path] = err.message;
        });
        setErrors(validationErrors);
      } else {
        // Manejar errores del servidor
        Alert.alert(
          'Error de autenticación', 
          error.message || 'Ocurrió un error al iniciar sesión. Por favor, inténtalo de nuevo.'
        );
      }
    } finally {
      setLoading(false);
    }
  };
  // Mostrar indicador de carga mientras se verifica la autenticación
  if (isCheckingAuth) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Verificando sesión...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Iniciar Sesión</Text>
        <Text style={styles.subtitle}>Ingresa tus credenciales para continuar</Text>
        <TextInput 
          placeholder="Email" 
          value={email} 
          style={[styles.input, errors.email ? styles.inputError : {}]} 
          onChangeText={(text) => {
            setEmail(text);
            // Limpiar error cuando el usuario empiece a escribir
            if (errors.email) {
              setErrors(prev => ({ ...prev, email: undefined }));
            }
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
          autoCorrect={false}
        />

{errors.email && <Text style={styles.errorText}>{errors.email}</Text>}


<TextInput 
  placeholder="Contraseña" 
  secureTextEntry 
  value={password} 
  style={[styles.input, errors.password ? styles.inputError : {}]} 
  onChangeText={(text) => {
    setPassword(text);
    // Limpiar error cuando el usuario empiece a escribir
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: undefined }));
    }
  }}
  editable={!loading}
  onSubmitEditing={handleLogin}
  returnKeyType="go"
/>
{errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        
        {/* Botón de Login */}
        <TouchableOpacity 
          onPress={handleLogin}
          style={[styles.primaryButton, loading && styles.buttonDisabled]}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.primaryButtonText}>Iniciar Sesión</Text>
          )}
        </TouchableOpacity>
        
        {/* Enlace a Registro */}
        <TouchableOpacity 
          onPress={() => navigation.navigate('Register')}
          style={styles.secondaryButton}
          disabled={loading}
        >
          <Text style={styles.secondaryButtonText}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
        
        {/* Enlace a recuperación de contraseña */}
        <TouchableOpacity 
          onPress={() => navigation.navigate('ForgotPassword')}
          disabled={loading}
        >
          <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#64748b',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 40,
    color: '#64748b',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
    shadowColor: '#9ca3af',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3b82f6',
    marginTop: 10,
    marginBottom: 20,
  },
  secondaryButtonText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
  },
  linkText: {
    color: '#3b82f6',
    textAlign: 'center',
    marginTop: 10,
    textDecorationLine: 'underline',
  },
  // Después de linkText en el StyleSheet
errorText: {
  color: '#ef4444',
  fontSize: 14,
  marginTop: -12,
  marginBottom: 16,
  textAlign: 'left',
},
inputError: {
  borderColor: '#ef4444',
  borderWidth: 1,
},
});