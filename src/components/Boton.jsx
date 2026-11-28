// >>> GUÍA DEL ARCHIVO (comentarios de estudio: busca «PISTA:» para ver las pistas)
// Capa: COMPONENTE · pieza visual reutilizable en varias pantallas
// Qué es: Boton con los estilos del campus.
//   <Boton titulo, onPress, variante = 'primario', icono, cargando = false, deshabilitado = false, pequeno =
//       false, style />
// Lo usan: AvisoPermisoNotificaciones.jsx, DialogoTexto.jsx, Estados.jsx, ResumenConducta.jsx, MisCitasView.jsx,
//     SolicitarCitaView.jsx, CambiarPasswordView.jsx, LoginView.jsx (+16 más)
//
// Para modificar: un cambio aquí se ve en TODAS las pantallas que lo usan.
//   Si solo quieres cambiar una pantalla, cámbialo en esa pantalla (por ejemplo con una prop o un style).
// <<< FIN GUÍA
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Texto from './Texto';
import { COLORES, ESPACIO, RADIO } from '../config/tema';

// >>> KIT DE IMPORTS (para el examen): lo que un componente suele necesitar. Si no se usa, no pasa nada.
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSesion } from '../context/SesionContext';
import { confirmar, avisar } from '../utils/dialogos';
import { validarTexto, aNumero, primerError } from '../utils/validaciones';
import { formatearFecha, formatearFechaHora, hoyISO, sumarDias, nombreDia, esFechaValida } from '../utils/fechas';
import { infoEstado, ESTADOS_CITA, ESTADOS_TAREA, ESTADOS_REPORTE } from '../config/estados';
import { SOMBRA } from '../config/tema';
// <<< FIN KIT DE IMPORTS

/**
 * Boton con los estilos del campus.
 *
 * Variantes:
 *   - primario   (azul #093E7A, el botón principal de cada pantalla)
 *   - guinda     (color institucional, para acciones destacadas)
 *   - secundario (borde azul, fondo blanco)
 *   - peligro    (rojo: eliminar, cancelar, anular)
 *   - texto      (sin fondo, como un enlace)
 *
 * Props: titulo, onPress, variante, icono (Ionicons), cargando, deshabilitado, pequeno.
 */
const VARIANTES = {
  primario: { fondo: COLORES.azul, texto: COLORES.blanco, borde: COLORES.azul },
  guinda: { fondo: COLORES.guinda, texto: COLORES.blanco, borde: COLORES.guinda },
  secundario: { fondo: COLORES.superficie, texto: COLORES.azul, borde: COLORES.azul },
  peligro: { fondo: COLORES.superficie, texto: COLORES.error, borde: COLORES.error },
  texto: { fondo: 'transparent', texto: COLORES.azul, borde: 'transparent' },
};

export default function Boton({
  titulo, onPress, variante = 'primario', icono, cargando = false, deshabilitado = false,
  pequeno = false, style,
}) {
  const colores = VARIANTES[variante] || VARIANTES.primario;
  const inactivo = deshabilitado || cargando;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      style={({ pressed }) => [
        estilos.boton,
        pequeno && estilos.pequeno,
        { backgroundColor: colores.fondo, borderColor: colores.borde },
        pressed && estilos.presionado,
        inactivo && estilos.inactivo,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colores.texto} />
      ) : (
        <View style={estilos.contenido}>
          {icono && <Ionicons name={icono} size={pequeno ? 16 : 18} color={colores.texto} />}
          <Texto negrita variante={pequeno ? 'pequeno' : 'normal'} color={colores.texto}>{titulo}</Texto>
        </View>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    minHeight: 48,
    paddingHorizontal: ESPACIO.lg,
    borderRadius: RADIO.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pequeno: { minHeight: 36, paddingHorizontal: ESPACIO.md, borderRadius: RADIO.sm },
  contenido: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO.sm },
  presionado: { opacity: 0.85 },
  inactivo: { opacity: 0.5 },
});
