# Daily Tracker — Setup

Everything is ready. Run one command to start:

```bash
cd /root/brain/daily-tracker && node server.js &
```

Then open: http://YOUR-VPS-IP:3000

To keep it running after logout:
```bash
nohup node /root/brain/daily-tracker/server.js > /tmp/tracker.log 2>&1 &
```

No npm install needed — uses only built-in Node.js modules.