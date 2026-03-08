Module.register("MMM-HeatMaps", {
  defaults: {
    dataFile: "habits/exercise.json",
    heatJsOptions: {},
  },

  getStyles() {
    return [this.file("heat.js.min.css"), this.file("MMM-HeatMaps.css")];
  },

  getScripts() {
    return [this.file("heat.min.js")];
  },

  start() {
    this.habitData = {};
    this.heatMapId = `mmm-heatmap-${this.identifier}`;
    this.loaded = false;
    this.sendSocketNotification("SET_CONFIG", {
      dataFile: this.config.dataFile,
      identifier: this.identifier,
    });
  },

  socketNotificationReceived(notification, payload) {
    if (notification === "DATA_UPDATE" && payload.identifier === this.identifier) {
      this.habitData = payload.data;
      if (!this.loaded) {
        this.loaded = true;
      } else {
        try { $heat.destroy(this.heatMapId); } catch (e) {}
      }
      this.updateDom();
    }
  },

  getDom() {
    const wrapper = document.createElement("div");
    wrapper.className = "mmm-heatmaps-wrapper";

    if (!this.loaded) {
      wrapper.innerHTML = "Loading...";
      wrapper.className = "dimmed light small";
      return wrapper;
    }

    const container = document.createElement("div");
    container.id = this.heatMapId;
    wrapper.appendChild(container);

    setTimeout(() => {
      if (typeof $heat === "undefined") return;
      $heat.render(container, this.getHeatJsOptions());
      this.populateData();
    }, 100);

    return wrapper;
  },

  getHeatJsOptions() {
    const defaults = {
      defaultView: "map",
      defaultYear: new Date(Date.now()).getFullYear(),
      showOnlyDataForYearsAvailable: true,

      sideMenu: {
        enabled: false,
      },
      title: {
        showText: false,
        showYearSelector: false,
        showConfigurationButton: false,
        showImportButton: false,
        showTitleDropDownButton: false,
        showCurrentYearButton: false,
      },
      views: {
        map: { enabled: true },
        chart: { enabled: true },
        line: { enabled: true },
        days: { enabled: true },
        months: { enabled: true },
        colorRanges: { enabled: true },
      },
    };

    return this.deepMerge(defaults, this.config.heatJsOptions);
  },

  populateData() {
    if (typeof $heat === "undefined") return;

    const id = this.heatMapId;

    // Reset existing data
    try {
      $heat.reset(id);
    } catch (e) {
      // Element may not be rendered yet
    }

    // Populate with habit data
    for (const [dateStr, count] of Object.entries(this.habitData)) {
      if (count > 0) {
        const parts = dateStr.split("-");
        const date = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        $heat.updateDate(id, date, count, null, false);
      }
    }

    // Single refresh after all data is loaded
    $heat.refresh(id);
  },

  deepMerge(target, source) {
    const result = Object.assign({}, target);
    for (const key in source) {
      if (
        source[key] &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === "object"
      ) {
        result[key] = this.deepMerge(target[key], source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  },
});
