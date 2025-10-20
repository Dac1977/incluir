// src/hooks/useSyncValidations.ts
import { useEffect } from 'react';
import { onNetworkChange, isOnline } from '../services/network.service';
import { sincronizarValidacionesPendientes } from '../services/validation.service';

export function useSyncValidations() {
  useEffect(() => {
    const unsubscribe = onNetworkChange(async isConnected => {
      if (isConnected) {
        console.log('Conexión detectada, sincronizando validaciones...');
        const resultado = await sincronizarValidacionesPendientes();
        console.log('Resultado de sincronización:', resultado);
      }
    });

    // Sincronizar al montar el hook (por si ya hay conexión)
    const checkAndSync = async () => {
      const online = await isOnline();
      if (online) {
        await sincronizarValidacionesPendientes();
      }
    };
    checkAndSync();

    return () => {
      unsubscribe();
    };
  }, []);
}