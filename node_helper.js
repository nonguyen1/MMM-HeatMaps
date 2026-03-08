const NodeHelper = require("node_helper");
const fs = require("fs");
const path = require("path");

module.exports = NodeHelper.create({
  watchers: {},

  socketNotificationReceived(notification, payload) {
    if (notification === "SET_CONFIG") {
      this.setupFileWatch(payload.dataFile, payload.identifier);
    }
  },

  setupFileWatch(dataFile, identifier) {
    const filePath = path.isAbsolute(dataFile)
      ? dataFile
      : path.resolve(this.path, dataFile);

    if (this.watchers[identifier]) {
      fs.unwatchFile(filePath);
    }

    this.readAndSend(filePath, identifier);

    fs.watchFile(filePath, { interval: 1000 }, () => {
      this.readAndSend(filePath, identifier);
    });
    this.watchers[identifier] = filePath;
  },

  readAndSend(filePath, identifier) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const data = JSON.parse(raw);
      this.sendSocketNotification("DATA_UPDATE", { identifier, data });
    } catch (err) {
      console.error(`[MMM-HeatMaps] Error reading ${filePath}:`, err.message);
      this.sendSocketNotification("DATA_UPDATE", { identifier, data: {} });
    }
  },

  stop() {
    for (const id in this.watchers) {
      fs.unwatchFile(this.watchers[id]);
    }
    this.watchers = {};
  },
});
