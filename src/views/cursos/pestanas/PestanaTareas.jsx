// >>> GUÍA DEL ARCHIVO (comentarios de estudio: busca «PISTA:» para ver las pistas)
// Módulo: Aula virtual · Tareas   ·   Capa: VISTA (pantalla) · lo que el usuario ve y toca
// Cadena: [esta vista] → viewmodels/useConsulta·useAccion → repositories/*Repository.js → services/api/*Api.js →
//     backend
// Qué es: Pestaña "Tareas" de un curso. - Estudiante: ve el estado de cada tarea (pendiente, entregada,
//     calificada, vencida) y su nota; al tocarla puede entregarla. - Docente: publica tareas; al tocar una ve
//     las entregas; el ícono de basurero la elimina.
// Se muestra dentro de: CursoDetalleView.jsx
// Desde aquí se va a: Entregas, Publicar, TareaDetalle
//
// Datos (repositorio → endpoint → backend):
//   AcademicoRepository.eliminarTarea() → DELETE /tareas/item/<int:id_tarea> (backend: tarea_routes.py →
//       eliminar())
//   AcademicoRepository.tareas() → GET /tareas/<int:id_carga> (backend: tarea_routes.py → listar())
// Botones / secciones: «Publicar tarea», «Sin tareas»
// Campos: «Eliminar tarea»
//
// Para modificar:
//   • Texto, etiqueta o botón → búscalo aquí abajo (Ctrl+F) y cámbialo.
//   • Mostrar un campo nuevo → primero que venga en el JSON (SELECT del repository del backend), luego aquí:
//     {x.campo && <Texto variante="pequeno">Campo: {x.campo}</Texto>}
//   • Campo de formulario → const [valor, setValor] = useState(''); <Campo etiqueta="..." valor={valor}
//       alCambiar={setValor} />
//     y agrégalo al objeto que se envía en accion.ejecutar(...).
//   • Regla local → validarTexto/validarEnlace dentro de primerError(...) (src/utils/validaciones.js). Pon la
//       misma regla en el service.
//   • Botón → <Boton titulo="..." variante="primario|guinda|secundario|peligro|texto" pequeno onPress={() =>
//       ...} />
//   • Ir a otra pantalla → navigation.navigate('Nombre', { id }). Pantalla nueva: src/navigation/pantallas.js.
// <<< FIN GUÍA
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Pantalla from '../../../components/Pantalla';
import Texto from '../../../components/Texto';
import Etiqueta from '../../../components/Etiqueta';
import Boton from '../../../components/Boton';
import Lista, { BotonIcono, ItemLista } from '../../../components/Lista';
import { Vacio } from '../../../components/Estados';
import useConsulta from '../../../viewmodels/useConsulta';
import AcademicoRepository from '../../../repositories/academicoRepository';
import { avisar, confirmar } from '../../../utils/dialogos';
import { formatearFechaHora } from '../../../utils/fechas';
import { ESTADOS_TAREA, colorNota, infoEstado } from '../../../config/estados';
import { COLORES, ESPACIO } from '../../../config/tema';
// >>> KIT DE IMPORTS (para el examen): lo que una pantalla suele necesitar. Si no se usa, no pasa nada.
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Tarjeta from '../../../components/Tarjeta';
import Campo from '../../../components/Campo';
import Selector from '../../../components/Selector';
import DialogoTexto from '../../../components/DialogoTexto';
import { Seccion, Fila, FilaDatos, Dato, Separador } from '../../../components/Basicos';
import { Aviso, Cargando } from '../../../components/Estados';
import useAccion from '../../../viewmodels/useAccion';
import AsistenciaRepository from '../../../repositories/asistenciaRepository';
import ConductaRepository from '../../../repositories/conductaRepository';
import MensajesRepository from '../../../repositories/mensajesRepository';
import PerfilRepository from '../../../repositories/perfilRepository';
import { useSesion } from '../../../context/SesionContext';
import { avisarResultado } from '../../../utils/dialogos';
import { validarTexto, validarEnlace, primerError } from '../../../utils/validaciones';
import { formatearFecha, hoyISO, esFechaValida, sumarDias } from '../../../utils/fechas';
import { ESTADOS_CITA, ESTADOS_REPORTE } from '../../../config/estados';
import { RADIO, SOMBRA } from '../../../config/tema';
import { useRef } from 'react';
import { validarNota, aNumero } from '../../../utils/validaciones';
import { soloHora, nombreDia, esHoraValida, unirFechaHora } from '../../../utils/fechas';
// <<< FIN KIT DE IMPORTS

/**
 * Pestaña "Tareas" de un curso.
 *   - Estudiante: ve el estado de cada tarea (pendiente, entregada, calificada, vencida)
 *     y su nota; al tocarla puede entregarla.
 *   - Docente: publica tareas; al tocar una ve las entregas; el ícono de basurero la elimina.
 */
export default function PestanaTareas({ idCarga, esDocente, navigation }) {
  // PISTA: «tareas» = datos que se cargan al abrir la pantalla: AcademicoRepository.tareas() → GET
  //     /tareas/<int:id_carga> (backend: tarea_routes.py → listar()). Úsalos con tareas.datos; tareas.recargar()
  //     vuelve a pedirlos.
  const tareas = useConsulta(() => AcademicoRepository.tareas(idCarga), [idCarga]);

  const eliminar = async (tarea) => {
    // El servidor no deja borrar una tarea que ya tiene entregas (se perderían las notas).
    if (tarea.entregas > 0) {
      avisar('No se puede eliminar', `"${tarea.titulo}" ya tiene ${tarea.entregas} entrega(s).`);
      return;
    }
    if (!await confirmar('Eliminar tarea', `Se eliminará "${tarea.titulo}".`, { textoAceptar: 'Eliminar', peligroso: true })) return;
    try {
      await AcademicoRepository.eliminarTarea(tarea.id_tarea);
      tareas.recargar();
    } catch (e) {
      avisar('No se pudo eliminar', e.message);
    }
  };

  // PISTA: desde aquí, lo que se dibuja (JSX). Para comentar dentro del JSX usa {/* ... */}. Mostrar algo solo
  //     si existe: {dato && <Texto>...</Texto>}.
  return (
    <Pantalla
      consulta={tareas}
      pie={esDocente && (
        <Boton titulo="Publicar tarea" icono="add-circle-outline"
          onPress={() => navigation.navigate('Publicar', { tipo: 'tarea', idCarga, titulo: 'Nueva tarea' })} />
      )}
    >
      {(datos) => (datos.tareas.length === 0 ? (
        <Vacio icono="document-text-outline" titulo="Sin tareas" mensaje="Aún no se publicaron tareas en este curso." />
      ) : (
        <Lista>
          {datos.tareas.map((t) => {
            const estado = infoEstado(ESTADOS_TAREA, t.estado);
            const tieneNota = t.calificacion !== null && t.calificacion !== undefined;
            return (
              <ItemLista
                key={t.id_tarea}
                icono="document-text"
                titulo={t.titulo}
                subtitulo={`Entrega: ${formatearFechaHora(t.fecha_entrega)}`}
                detalle={`${t.bimestre}° bimestre${!esDocente && t.fuera_de_plazo ? ' · entregada fuera de plazo' : ''}`}
                derecha={esDocente ? (
                  <BotonIcono icono="trash-outline" color={COLORES.error} etiqueta="Eliminar tarea" onPress={() => eliminar(t)} />
                ) : (
                  <View style={estilos.estado}>
                    <Etiqueta texto={estado.texto} tono={estado.tono} />
                    {tieneNota && <Texto negrita color={colorNota(t.calificacion)}>{t.calificacion}</Texto>}
                  </View>
                )}
                onPress={esDocente
                  ? () => navigation.navigate('Entregas', { idTarea: t.id_tarea, titulo: t.titulo })
                  : () => navigation.navigate('TareaDetalle', { tarea: t, idCarga, titulo: t.titulo })}
              />
            );
          })}
        </Lista>
      ))}
    </Pantalla>
  );
}

// PISTA: estilos de esta pantalla. Colores/espacios: src/config/tema.js (COLORES, ESPACIO, RADIO).
const estilos = StyleSheet.create({
  estado: { alignItems: 'flex-end', gap: ESPACIO.xs },
});
