Alchemy Builder v2

Cambios de esta versión:
- Se convirtieron 9370 archivos DDS de itemicon2.zip a PNG dentro de la carpeta icons/.
- La interfaz tiene una paleta más oscura, azul/dorada y con mejor contraste.
- La web intenta mostrar iconos por convención A<ID>.png. Si no existe, muestra el ID como placeholder.
- Se actualizó el contador de iconos disponibles en pantalla.

Cómo usar:
1. Abrí index.html en el navegador.
2. Elegí Alch-N, Alch-M o Alch-S.
3. Cambiá idioma ES/EN.
4. Seleccioná un slot y reemplazá el item.
5. Exportá el TXT.

Importante:
Si algunos items siguen sin icono, no es problema de conversión: esos items usan un nombre interno de icono que no coincide con el ID del item. Para resolverlos al 100% haría falta el archivo/tabla que relacione item ID -> icono.

Fallos de conversión DDS: 1


Cambios v3:
- Se eliminó el bloque 'Ver imagen de referencia'.
- Se mantiene PNG/WebP-compatible para poder abrir index.html directamente con doble clic.


CAMBIOS v4
----------
- Se agregó la vinculación de iconos usando C_Item(2).ini.
- C_Item vincula el ID del item con el archivo real del icono. Ejemplo: 18613 -> I02007.png.
- Iconos PNG convertidos detectados: 9370.
- Iconos vinculados desde C_Item: 27836.
- IDs únicos usados en las 3 alquimias: 91.
- Iconos resueltos para las alquimias: 36.
- Iconos faltantes todavía: 55.

Si algunos iconos siguen sin aparecer, el motivo más probable es que ese ID no existe en este C_Item(2).ini
o que el archivo de icono indicado por C_Item no está dentro de la carpeta icons/.


V5: Interfaz actualizada con paleta viva/neón y mejor contraste.
