# PC & LAPTOP — GitHub & Render

1. Загрузите папку `pc-laptop-render` в репозиторий на GitHub.
2. На Render создайте **Web Service**, подключите репозиторий:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Для постоянного сохранения базы (пользователи, заказы, публикации, чат) на Render можно подключить **Disk** на `/opt/render/project/src/data` (или использовать серверный JSON-файл `data/db.json`).
