if (!crypto.randomUUID) {
  crypto.randomUUID = () =>
    "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
      (
        +c ^
        (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))
      ).toString(16)
    );
}

Module.register("MMM-HeatMaps", {
  defaults: {
    dataFile: "habits/exercise.json",
    lastNMonths: 0,
    heatJsOptions: {}
  },

  getStyles() {
    return [this.file("heat.js.min.css"), this.file("MMM-HeatMaps.css")];
  },

  getScripts() {
    return [this.file("heat.min.js")];
  },

  start() {
    this.habitData = null;
    this.heatMapId = `mmm-heatmap-${this.identifier}`;
    const dataFiles = Array.isArray(this.config.dataFile)
      ? this.config.dataFile
      : [this.config.dataFile];
    this.sendSocketNotification("SET_CONFIG", {
      dataFiles: dataFiles,
      identifier: this.identifier
    });
  },

  socketNotificationReceived(notification, payload) {
    if (
      notification === "DATA_UPDATE" &&
      payload.identifier === this.identifier
    ) {
      this.habitData = payload.data;
      try {
        $heat.destroy(this.heatMapId);
      } catch (e) {}
      this.updateDom();
    }
  },

  getDom() {
    const wrapper = document.createElement("div");

    if (!this.habitData) {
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
      for (const [dateStr, count] of Object.entries(this.habitData)) {
        if (count > 0) {
          const [y, m, d] = dateStr.split("-").map(Number);
          $heat.updateDate(
            this.heatMapId,
            new Date(y, m - 1, d),
            count,
            null,
            false
          );
        }
      }
      $heat.refresh(this.heatMapId);
    }, 100);

    return wrapper;
  },

  getHeatJsOptions() {
    const defaults = {
      defaultView: "map",
      showOnlyDataForYearsAvailable: true,
      sideMenu: { enabled: false },
      title: {
        showText: false,
        showYearSelector: false,
        showConfigurationButton: false,
        showImportButton: false,
        showTitleDropDownButton: false,
        showCurrentYearButton: false
      },
      views: {
        map: { enabled: true },
        chart: { enabled: true },
        line: { enabled: true },
        days: { enabled: true },
        months: { enabled: true },
        colorRanges: { enabled: true }
      }
    };

    if (this.config.lastNMonths > 0 && this.config.lastNMonths < 12) {
      const now = new Date();
      const startDate = new Date(
        now.getFullYear(),
        now.getMonth() - this.config.lastNMonths + 1,
        1
      );
      const startMonth = startDate.getMonth(); // 0-indexed for Heat.js

      defaults.startMonth = startMonth;
      defaults.defaultYear = startDate.getFullYear();

      const months = [];
      for (let i = 0; i < this.config.lastNMonths; i++) {
        const d = new Date(
          startDate.getFullYear(),
          startDate.getMonth() + i,
          1
        );
        months.push(d.getMonth() + 1); // 1-indexed for monthsToShow
      }
      defaults.views.map.monthsToShow = months;
    }

    return this.deepMerge(defaults, this.config.heatJsOptions);
  },

  deepMerge(target, source) {
    const result = { ...target };
    for (const key in source) {
      result[key] =
        source[key] &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === "object"
          ? this.deepMerge(target[key], source[key])
          : source[key];
    }
    return result;
  }
});
