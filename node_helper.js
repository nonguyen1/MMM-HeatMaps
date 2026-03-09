const NodeHelper = require("node_helper");
const fs = require("fs");
const path = require("path");

module.exports = NodeHelper.create({
  watchers: {},

  socketNotificationReceived(notification, payload) {
    if (notification === "SET_CONFIG") {
      this.setupFileWatch(payload.dataFiles, payload.identifier);
    }
  },

  setupFileWatch(dataFiles, identifier) {
    if (this.watchers[identifier]) {
      fs.unwatchFile(this.watchers[identifier]);
    }

    const filePath = this.resolveDataFile(dataFiles);
    if (!filePath) {
      console.error(
        `[MMM-HeatMaps] No data file found. Tried: ${dataFiles.join(", ")}`
      );
      this.sendSocketNotification("DATA_UPDATE", { identifier, data: {} });
      return;
    }

    this.readAndSend(filePath, identifier);

    fs.watchFile(filePath, { interval: 1000 }, () => {
      this.readAndSend(filePath, identifier);
    });
    this.watchers[identifier] = filePath;
  },

  resolveDataFile(dataFiles) {
    for (const dataFile of dataFiles) {
      const resolved = path.isAbsolute(dataFile)
        ? dataFile
        : path.resolve(this.path, dataFile);
      if (fs.existsSync(resolved)) {
        return resolved;
      }
    }
    return null;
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
  }
});
