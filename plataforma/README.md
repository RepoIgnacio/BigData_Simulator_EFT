# Centro de datos Asignatura Big Data (BIY7131): examen final transversal (EFT)
Aplicación web que entrega a los estudiantes los datos del **examen final transversal (EFT)** en AWS Academy Learner Lab. Reúne en **un solo caso**, **Citi Bike** (el sistema de bicicletas compartidas de Jersey City y Hoboken, en Nueva Jersey), el procesamiento batch y el streaming. Es una plataforma distinta de la de las actividades semanales (caso Cordillera Retail) y de la de los parciales: cada una tiene su propia instancia y su propio bucket. Se basa en el código de la plataforma de los parciales, con el modo EFT fijo.
- **Batch:** viajes de **septiembre a diciembre** del periodo anterior al actual, un archivo CSV por mes, y los maestros de estaciones (código, identificador GBFS, nombre, ciudad, coordenadas y capacidad) y de parámetros de estación (demanda en hora punta y umbrales de vacía y llena). Los viajes parten de los datos reales que publica Citi Bike y se entregan como los deja el sistema fuente, con problemas de calidad. No todos los meses llegan en el mismo formato.
- **Streaming:** eventos `viaje_iniciado` y `estado_estacion`, este último con los nombres del feed GBFS `station_status`. Simulador con escenarios normal y hora punta, rebalanceo de estaciones, opción de defectos, CRUD de eventos, feed para el productor de CloudShell y publicación opcional en Kinesis Data Streams. **Está habilitado desde el inicio, sin código de desbloqueo.**
- **Superset:** no está en la pila. Los estudiantes lo despliegan como en las actividades semanales (carpeta [`superset/`](superset/)).
## Arquitectura
```
generador (Python, una vez) --/datos--> backend (Node.js + Express) --> PostgreSQL (db)
Navegador --80--> frontend (nginx) --/api--> backend --> Amazon S3 / Kinesis (LabInstanceProfile)
Superset (lo despliega el estudiante) --> Athena sobre S3  (o db en solo lectura, usuario superset_ro)
```
Todo corre en **una EC2** con Docker Compose, en la VPC por defecto del laboratorio, creada con **CloudFormation**.
| Contenedor | Función |
|---|---|
| `generador` | Lleva los viajes base (`generador/base/`, Citi Bike septiembre a diciembre de 2025) al periodo de los datos y escribe los archivos del lote. Se ejecuta una vez y termina |
| `db` | PostgreSQL 16. Guarda los datos fuente, el estado de las estaciones y las vistas |
| `backend` | API, carga inicial, exportaciones CSV y Parquet, simulador de eventos, publicación en Kinesis |
| `frontend` | nginx con las tres páginas y proxy hacia `/api` |
## El periodo de los datos
El histórico batch corresponde al **periodo anterior al actual** (el año anterior al de hoy) y se calcula solo al crear el entorno. Cada día del periodo toma los viajes del día de 2025 con el mismo día de la semana más cercano, con las mismas horas y duraciones; con el periodo 2025 los viajes son los reales. Se puede fijar con el parámetro `PeriodoDatos` de la plantilla o con `PERIODO_DATOS` en `.env`. Con el mismo periodo, todas las instancias reciben exactamente los mismos archivos. El streaming usa siempre la fecha real.
La página batch muestra **Valores de control de tu entorno** (`GET /api/batch/controles`) solo con el tamaño y las líneas de los archivos exportados, para que el estudiante compruebe su ingesta. Las cifras de limpieza y de negocio son parte de lo que se evalúa y no están en la instancia ni en este repositorio.
## Páginas
1. **Centro de datos Asignatura Big Data - Examen final transversal** (`index.html`): bienvenida, estado del entorno y acceso a batch y streaming.
2. **EFT: procesamiento batch** (`batch.html`): el caso, archivos disponibles, exportación a `export_batch/`, últimos 10 registros y agregar viajes.
3. **EFT: procesamiento streaming** (`streaming.html`): fuente de eventos, últimos 10 eventos, CRUD, estaciones que necesitan rebalanceo, archivos del examen (productor, Lambda, SQL) y exportación a `export_streaming/`.
Las páginas parten del texto de las evaluaciones parciales y `js/modo.js` lo adapta al EFT al cargar, según `evaluacion` en `GET /api/sistema/info`.
## Puesta en marcha local
```bash
cp .env.example .env            # define las claves
docker compose up -d --build    # primera vez: el generador y la carga inicial demoran unos minutos
# para probar S3 sin AWS:
docker compose -f docker-compose.yml -f docker-compose.s3-local.yml up -d
```
Abre `http://localhost:8083` (el puerto `PUERTO_WEB` de tu `.env`; en AWS es el 80). Usa puertos distintos de la plataforma semanal (8081) y la de los parciales (8082), así que las tres pueden correr a la vez. Pruebas del backend: `cd backend && npm test` (necesita un PostgreSQL de prueba; ver `backend/test/helpers.js`). Pruebas del generador: `cd generador && python -m unittest test_generador`.
## Despliegue en AWS
Plantilla `cloudformation/centro-datos-bigdata-eft.yaml`. Crea la instancia `centro-datos-big-data-eft` y el bucket `centro-datos-bigdata-eft-bucket-<sufijo>`, clona el repositorio indicado en `RepositorioGit` y levanta la aplicación de la carpeta `CarpetaApp` (por defecto `plataforma`). Guía paso a paso: [`docs/guia_estudiante.md`](docs/guia_estudiante.md). Para desplegar Superset desde la consola, la pila debe crearse con `AbrirSSH = si`.
## Streaming sin código
`GET /api/sistema/fases` informa que streaming está habilitado desde el inicio, porque la plantilla fija `EVALUACION=eft`. El mecanismo de desbloqueo con códigos del código base de los parciales no se usa aquí (ver [`unlockingStreaming/README.md`](unlockingStreaming/README.md)).
## Datos
Los viajes y estaciones base provienen de **Citi Bike System Data** (https://citibikenyc.com/system-data), publicados por Lyft Bikes and Scooters, LLC, y se usan con fines educativos. Algunas estaciones con viajes ya no figuran en el feed GBFS actual (entre ellas HB102, Hoboken Terminal): sus datos se derivan de los viajes y su capacidad es estimada.
## Documentación
- [`docs/guia_estudiante.md`](docs/guia_estudiante.md): cómo crear el Centro de datos del examen.
- [`superset/README.md`](superset/README.md): despliegue y conexiones de Superset.
