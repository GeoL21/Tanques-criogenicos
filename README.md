# Tanques criogénicos · Clínica Reina Catalina

Registro automático del nivel de los tanques criogénicos de Barranquilla y Baranoa.

1. El técnico sube la foto del manómetro de nivel al tema de su sede en el grupo de Telegram **Gases Medicinales**.
2. El bot **Tanque criogenico** la recoge (cada 5 minutos). Gemini **ubica** en la foto el eje, la punta de la aguja y las marcas con número; el código calcula el ángulo y lo convierte en pulgadas (más preciso que pedirle a la IA el número). La lectura queda en la hoja **Tanques criogénicos** (cuenta cilindrocrc).
3. El bot responde debajo de la foto con el reporte: nivel, consumo o recarga, promedio de 7 días y cuántos días faltan para el nivel de recarga (calculado con el consumo de las últimas 48 h).
4. Este repositorio es el **tablero (PWA)** para consultar todo desde el celular o el PC.

| Sede | Capacidad | Escala del manómetro | Nivel de recarga |
|---|---|---|---|
| Barranquilla | 136 pulg | 0–200 pulg | 40 pulg |
| Baranoa | 80 pulg | 0–100 pulg | 24 pulg |

## Archivos

- `index.html`, `sw.js`, `manifest.webmanifest`, íconos: el tablero.
- `config.js`: dirección de la implementación de Apps Script.
- `apps-script/`: código del bot y de la hoja (se copia en el Apps Script de la hoja).

Vista de demostración con datos de ejemplo: agrega `?demo=1` a la dirección del tablero.

## Instalación (una sola vez)

### 1. Clave de Gemini
En **aistudio.google.com** (con la cuenta cilindrocrc) → *Get API key* → *Create API key*. Copiarla.

### 2. Hoja y Apps Script
1. En el Drive de cilindrocrc, crear una hoja nueva llamada **Tanques criogénicos**.
2. *Extensiones → Apps Script*. Crear dos archivos, `Code.gs` y `Calculos.gs`, y pegar el contenido de la carpeta `apps-script/`.
3. *Servicios (+)* → agregar **Google Sheets API**.
4. *Configuración del proyecto → Propiedades del script*, agregar:
   - `TELEGRAM_TOKEN`: la clave del bot que dio @BotFather.
   - `GEMINI_KEY`: la clave de Gemini.
   - `CODIGO_PWA`: el código de acceso que se escribirá en el tablero.
5. Elegir la función **configurar** y tocar *Ejecutar*. Aceptar los permisos. Crea las pestañas, las tablas, la carpeta de fotos y la revisión cada 5 minutos.
6. *Implementar → Nueva implementación → Aplicación web*. Ejecutar como: **yo**. Acceso: **cualquier usuario**. Copiar la dirección que termina en `/exec` y pegarla en `config.js`.

### 3. Prueba
Subir una foto al tema de cada sede. En máximo 5 minutos el bot responde debajo. Para no esperar: en la hoja, menú **Tanques → Revisar Telegram ahora**.

Si el bot responde que no sabe de qué tanque es el tema, escribir en ese tema `/sede Barranquilla` o `/sede Baranoa`.

## Recargas y número de remisión

- Cuando el bot detecta una recarga (el nivel sube 3 pulg o más), lo dice en el reporte y pide: *"Responde a este mensaje con el número de remisión de Messer"*.
- Un **técnico** (quien haya subido alguna foto del tanque) toca **Responder** sobre ese mensaje y escribe el número. El bot lo guarda en la pestaña **Recargas** y confirma.
- Si se equivocó, responde otra vez al mensaje de la recarga con el número correcto.
- Mientras falte la remisión, el bot lo recuerda **a las 7:00 a. m.** en el tema de esa sede.
- En **Recargas** se pueden agregar columnas propias (precio, factura, pago): el bot solo escribe en las suyas.

## Uso diario

- `/estado` en un tema: el bot responde con el estado de ese tanque.
- `/corregir 41`: un técnico corrige el nivel si la IA se equivocó. Respondiendo al reporte del bot o a la foto, corrige esa lectura; escrito solo en el tema, corrige la última foto de ese tanque. La fila queda *Corregida* con quién la corrigió, todo se recalcula y el bot manda el reporte nuevo.
- Lectura **Dudosa** o mal leída: escribir el nivel correcto en *Nivel (pulg)*. La fila pasa sola a **Corregida** y todo se recalcula en unos segundos.
- **Foto en el tema equivocado:** si la foto es del manómetro de la otra sede (por ejemplo, números hasta 200 en el tema de Baranoa, cuyo manómetro llega a 100, o la carátula de la otra sede), el bot no la cuenta, no reemplaza la lectura anterior ni crea recargas. Queda *Descartada* y el bot pide subirla en el tema correcto.
- **Control con el consumo:** el bot calcula cuánto debería marcar el tanque según la última lectura y el consumo de las últimas 48 h. Si el cálculo por ángulo y la lupa no coinciden, se queda con el más cercano a eso. Si la lectura se aleja más de 6 pulg (+25 % de lo que debía bajar), o sube entre 3 y 10 pulg (una recarga sube más), queda *Dudosa* y el bot pide confirmar con `/corregir`.
- Si un técnico manda otra foto del mismo tanque antes de 30 minutos, la nueva **reemplaza** a la anterior (queda como *Reemplazada* y no cuenta en los cálculos). Si la IA está ocupada, el reemplazo se decide cuando por fin lee la foto (así una remisión nunca borra una lectura).
- **Remisión sin foto del manómetro (18 nov 2026):** si llega la remisión y no hay recarga esperando (nadie subió la foto del tanque lleno), el bot crea la recarga con los niveles de la remisión ("ID de la lectura" = *Desde remisión*), siempre que suba 3 pulg o más, no pase la capacidad y el nivel inicial se parezca a la última foto (entre 3 pulg más y 20 pulg menos). Si no cuadra, pide la foto o `/corregir`. También agrega en Lecturas una lectura *Corregida* con el nivel final de la remisión (ID `T-REM-número`), para que el tablero y los días para recargar partan del tanque lleno. Cuando después llega la foto del manómetro, la une a esa recarga y no pide la remisión otra vez.
- **Foto de la remisión:** el técnico puede responder al mensaje *Falta la remisión* (o al reporte de la recarga) con la **foto** de la remisión; el bot la lee como remisión y nunca como manómetro. Si la IA está ocupada, la deja en cola y responde sola después.
- A las 7:00 a. m. el bot avisa en el tema si un tanque lleva más de 24 horas sin foto.
- **Colores del tanque** (tablero y reporte):
  - Verde: por encima del 90 %, o faltan más de 2 días para el nivel de recarga.
  - Naranja (**Recarga pronto**): faltan 2 días o menos. Es el tiempo que necesita Messer.
  - Rojo: en el nivel de recarga o a menos de 1 día.
  - Los días se calculan con el consumo de las **últimas 48 h**, sin contar recargas (hacen falta unas 12 h de lecturas). Si en las últimas horas el consumo es mucho más alto, se usa ese.
- Para cambiar capacidad o nivel de recarga: pestaña **Config**.

## Consumo en m³ y pesos (19 dic 2026)

- La pestaña **Aforo** (Sede | Pulgadas | m³ | kg) es la tabla de conversión de cada tanque. Se copió una sola vez con la función `copiarAforo` desde la hoja *Tanque de oxigeno Barranquilla/Baranoa* (que no se modifica).
- En **Lecturas**, *m³ consumidos* = m³ de la lectura anterior − m³ de esta (misma sede, interpolando decimales). Si el nivel subió (recarga) es 0. *Costo del consumo* usa el precio del año en **Precios y presupuesto**.
- En **Recargas**, *m³ por tabla* sale de la misma pestaña Aforo.
- El tablero muestra en cada tanque **Hoy** y **Mes**: m³ consumidos y su costo.
- Prueba: Barranquilla de 90" a 84" = 236 m³ × $2.787 = $657.732.
