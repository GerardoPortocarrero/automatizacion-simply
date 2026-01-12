# automatizacion-simply

Este repositorio contiene el proyecto "SimpliRoute Dashboard", una aplicación web para la visualización y análisis de datos de operaciones logísticas de SimpliRoute.

## SimpliRoute Dashboard (Frontend)

Esta es una aplicación frontend desarrollada en React que consume y visualiza datos de la API de SimpliRoute.

### Estado Actual

Actualmente, la aplicación se encuentra en fase de prototipo. No se conecta todavía a la API real de SimpliRoute, sino que carga datos de ejemplo desde un archivo local `datos.txt` para simular el funcionamiento y desarrollar la interfaz.

### Características

- **Visualización de Datos:** Muestra datos de la flota en una tabla interactiva en la página principal.
- **Navegación:** Utiliza `react-router-dom` para navegar entre las diferentes páginas de reportes.
- **Páginas de Reportes:** Incluye secciones para:
    - `DailyRouteReport` (Reporte de Ruta Diaria)
    - `OnTimeDeliveryReport` (Reporte de Entregas a Tiempo)
    - `VehiclePerformanceReport` (Reporte de Rendimiento de Vehículos)
- **Gestión de Estado:** Centraliza el estado de la flota a través de React Context (`FleetContext`).

### Scripts Disponibles

Para trabajar con el proyecto, puedes usar los siguientes scripts de npm desde el directorio `simpliroute-dashboard`:

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Ejecutar en modo de desarrollo:**
    Inicia la aplicación en `http://localhost:5173` (o el puerto que indique Vite).
    ```bash
    npm run dev
    ```

3.  **Construir para producción:**
    Crea una versión optimizada de la aplicación en la carpeta `dist`.
    ```bash
    npm run build
    ```

4.  **Linting:**
    Analiza el código para encontrar y corregir problemas.
    ```bash
    npm run lint
    ```

---

## Análisis de la API de SimpliRoute (Backend)

La API de SimpliRoute es una API RESTful que permite la gestión completa de operaciones logísticas. La autenticación se realiza a través de un token de API que se debe incluir en la cabecera `Authorization` de cada solicitud.

*Esta sección describe la API a la que el frontend se conectará en el futuro.*

### Datos Obtenibles

La API proporciona acceso a una amplia gama de datos, entre los que se incluyen:

- **Visitas:** Información detallada de cada punto de entrega o recogida.
- **Rutas:** Secuencia de visitas asignadas a un vehículo.
- **Planes:** Agrupación de rutas y visitas para un día específico.
- **Vehículos:** Datos de la flota (capacidad, ubicaciones, etc.).
- **Conductores:** Información de los responsables de las entregas.
- **Clientes:** Datos de los clientes.
- **Datos GPS:** Ubicación en tiempo real de los vehículos.

### Reportes Generables

Con los datos disponibles, es posible generar una variedad de reportes para el análisis y seguimiento de las operaciones:

1.  **Reporte Ruta (`DailyRouteReport`):**
    - **Contenido:** Rutas planificadas por conductor, secuencia de visitas, horarios planificados vs. horarios reales.
    - **Fuentes de Datos:** `Visits`, `Routes`, `Plans`, `Users`.

2.  **Rendimiento de Vehículos (`VehiclePerformanceReport`):**
    - **Contenido:** Distancia total recorrida, número de visitas completadas, carga total transportada por vehículo.
    - **Fuentes de Datos:** `Vehicles`, `Routes`, `Visits`, `GPS Data`.

3.  **Reporte Entregas a Tiempo (`OnTimeDeliveryReport`):**
    - **Contenido:** Porcentaje de visitas completadas dentro de la ventana horaria planificada.
    - **Fuentes de Datos:** `Visits`, `Routes`.