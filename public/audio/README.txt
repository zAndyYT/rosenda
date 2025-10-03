INSTRUCCIONES PARA AÑADIR MÚSICA DE CUMPLEAÑOS

1. Descarga un archivo MP3 de música de cumpleaños (por ejemplo, "Happy Birthday" o cualquier canción festiva)
2. Renombra el archivo a "birthday-music.mp3"
3. Coloca el archivo en esta carpeta (public/audio/)
4. Reinicia la aplicación si ya está en ejecución

Alternativamente, puedes modificar el archivo src/App.jsx para usar una URL directa a un archivo MP3 en línea:

```javascript
const audio = new Audio('https://URL_DE_TU_ARCHIVO_MP3');
```

Nota: Debido a las políticas de reproducción automática de los navegadores, el audio solo se reproducirá después de que el usuario interactúe con la página (haciendo clic en cualquier parte). 