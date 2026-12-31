# Centro de datos Asignatura Big Data (BIY7131) - Plataforma del examen final transversal (EFT)
**Plataforma de datos del examen final transversal (EFT) de la asignatura Big Data de Duoc UC.** Es una aplicación web que cada estudiante levanta en su propia cuenta de **AWS Academy Learner Lab**. De aquí salen todos los datos del examen: no hace falta buscar archivos ni depender de APIs públicas.
## Para qué sirve
En el EFT consolidas lo que practicaste en las actividades y en los parciales con el caso **Citi Bike**: el sistema de bicicletas compartidas de Jersey City y Hoboken (Nueva Jersey, Estados Unidos). Sus estaciones se vacían o se llenan según la hora, y operaciones necesita saber dónde llevar bicicletas primero. El Centro de datos te entrega, sobre ese caso:
| Parte | Qué te entrega | Qué haces con ello |
|---|---|---|
| **Batch** | Viajes de **septiembre a diciembre** del periodo anterior al actual (se calcula solo al crear tu entorno) y los maestros de estaciones y de parámetros de estación. Los viajes parten de los datos reales de Citi Bike y llegan con los problemas de calidad de un sistema real, y no todos los meses vienen en el mismo formato | Los exportas a tu bucket de S3 y los llevas por ingesta, limpieza, data lake, procesamiento y visualización |
| **Streaming** | Viajes que comienzan y el estado de cada estación en vivo, con el formato del feed GBFS. **Viene habilitado desde el inicio, sin código** | Los envías a Kinesis, los validas con Lambda, los guardas con Firehose y los cruzas con el histórico |
> Esta plataforma es **distinta** de la de las actividades semanales (caso Cordillera Retail) y de la de los parciales: se crea en otra instancia, con otro bucket. No reutilices las pilas anteriores: elimínalas antes para no gastar presupuesto del laboratorio.
## Antes de empezar
1. Descarga la plantilla [`centro-datos-bigdata-eft.yaml`](https://raw.githubusercontent.com/RepoIgnacio/BigData_Simulator_EFT/main/plataforma/cloudformation/centro-datos-bigdata-eft.yaml) (clic derecho, *Guardar enlace como*).
2. Inventa una **clave de acceso** de 8 a 40 caracteres y anótala. Se pide para exportar y para editar datos. Compruébala con **Ingresar clave** al abrir el Centro de datos: no se puede recuperar.
## Crear tu entorno
1. En AWS Academy abre el **Learner Lab**, pulsa **Start Lab** y entra a la consola de AWS.
2. **CloudFormation** → **Create stack** → **With new resources** → **Upload a template file** → elige `centro-datos-bigdata-eft.yaml`.
3. Nombre de la pila: `centro-datos-big-data-eft`. Escribe tu **ClaveAcceso**. Deja **PeriodoDatos** en `auto`: carga los datos del periodo anterior al que cursas la asignatura. **NombreParDeClaves** ya viene en `vockey`, el par de claves del Learner Lab: déjalo así (puedes descargarlo en **AWS Details** de AWS Academy). **AbrirSSH** ya viene en `si` (lo necesitas para instalar Superset): déjalo así. Deja lo demás igual.
4. En **Configurar opciones de pila** → **Permisos** → **Rol de IAM**, selecciona **LabRole**. Luego **Next** → **Submit**.
5. Espera **CREATE_COMPLETE** (8 a 15 minutos).
6. En la pestaña **Outputs** abre **UrlDashboard** (con `http://`) y anota **NombreBucket**.
7. En la página de inicio pulsa **Ingresar clave**, escribe tu clave y comprueba el acceso a S3. Debe decir *Accesible*. La cabecera dice **Examen final transversal**.
Se crea una instancia EC2, un bucket de S3 **propio** (con un nombre del tipo `centro-datos-bigdata-eft-bucket-a1b2c3d4`), un grupo de seguridad y una IP elástica. Todo en tu cuenta. El paso a paso completo está en [`plataforma/docs/guia_estudiante.md`](plataforma/docs/guia_estudiante.md).
## Cómo se usa
- Las dos partes, batch y streaming, están disponibles desde el inicio.
- Lo que construyas en AWS (Glue, DataBrew, Athena, Kinesis, Lambda, Firehose, Superset) lo haces tú, siguiendo el enunciado del examen.
## Al terminar
Detén el simulador de streaming, elimina `citibike-firehose` y `citibike-stream` y, si no vas a seguir, elimina la pila desde CloudFormation. El bucket se conserva: vacíalo y elimínalo si ya no lo necesitas. **No pulses Reset** en el Learner Lab: borra todo.
## Estado
Probado en local (Docker) y en AWS Academy Learner Lab.
## Datos
Los viajes y estaciones provienen de **Citi Bike System Data** (https://citibikenyc.com/system-data), de Lyft Bikes and Scooters, LLC, adaptados con fines educativos.
## Autor
Desarrollado por **Ignacio Andrés Pastenet Muñoz**. Docente y Coordinador de Línea Cloud, DuocUC.
