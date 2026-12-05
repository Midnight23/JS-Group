// Praise Olaniyi

import { fetchEarthWeather, fetchMarsWeather } from "./api.js";

function setText(element, value) {
  if (element) {
    element.textContent = value;
  }
}

function formatTemperature(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "--";
  }

  if (unit === "F") {
    return String(Math.round((value * 9) / 5 + 32));
  }
  return String(Math.round(value));
}

function formatTemperaturePair(high, low, unit) {
  return `${formatTemperature(high, unit)} / ${formatTemperature(low, unit)} °${unit}`;
}

function average(values) {
  const validValues = values.filter(
    (value) => typeof value === "number" && Number.isFinite(value),
  );
  if (validValues.length === 0) {
    return null;
  }
  return validValues.reduce((total, value) => total + value, 0) / validValues.length;
}

function clearSolList(list) {
  while (list.firstChild) {
    list.removeChild(list.firstChild);
  }
}

function addSolDetail(card, text, isDaylight) {
  const detail = document.createElement("p");
  detail.className = isDaylight ? "sol-detail sol-daylight" : "sol-detail";
  detail.textContent = text;
  card.appendChild(detail);
}

function renderSols(list, sols, unit) {
  clearSolList(list);

  sols.forEach((sol) => {
    const card = document.createElement("article");
    card.className = "sol-item";

    const heading = document.createElement("h4");
    heading.textContent = sol.sol === null ? "Sol unavailable" : `Sol ${sol.sol}`;
    card.appendChild(heading);

    const date = document.createElement("p");
    date.className = "sol-date";
    date.textContent = sol.earthDate || "Earth date unavailable";
    card.appendChild(date);

    addSolDetail(
      card,
      `Air: ${formatTemperaturePair(sol.airHigh, sol.airLow, unit)}`,
      false,
    );
    addSolDetail(
      card,
      `Ground: ${formatTemperaturePair(sol.groundHigh, sol.groundLow, unit)}`,
      false,
    );
    addSolDetail(
      card,
      `Pressure: ${sol.pressure === null ? "--" : sol.pressure} Pa (${sol.pressureTrend || "Unknown"})`,
      false,
    );
    addSolDetail(card, `Sky: ${sol.sky || "Unknown"} · UV: ${sol.uv || "Unknown"}`, false);
    addSolDetail(card, `Season: ${sol.month || "Unknown"}`, false);
    addSolDetail(
      card,
      `Sunrise: ${sol.sunrise || "--"} · Sunset: ${sol.sunset || "--"} · Daylight: ${sol.daylight || "--"}`,
      true,
    );

    list.appendChild(card);
  });
}

function showDashboardError(message, list) {
  setText(document.getElementById("air-summary"), "--");
  setText(document.getElementById("ground-summary"), "--");
  setText(document.getElementById("pressure-summary"), "--");
  setText(document.getElementById("pressure-trend"), "Pressure data unavailable");
  setText(document.getElementById("data-state"), "ERROR");
  setText(document.getElementById("weather-status"), "Mars weather could not be loaded.");
  setText(document.getElementById("weather-error"), message);
  document.getElementById("weather-error").hidden = false;
  clearSolList(list);
}

function initializeDashboard() {
  const form = document.getElementById("weather-filters");
  if (!form) {
    return;
  }

  const period = document.getElementById("sol-range");
  const unitSelect = document.getElementById("temperature-unit");
  const list = document.getElementById("sol-list");
  const status = document.getElementById("weather-status");
  const errorMessage = document.getElementById("weather-error");
  const timelineTitle = document.getElementById("timeline-title");
  let latestRequest = 0;

  async function loadWeather() {
    const requestId = ++latestRequest;
    const count = Number(period.value);
    const unit = unitSelect.value === "fahrenheit" ? "F" : "C";

    setText(document.getElementById("data-state"), "LOADING");
    setText(status, "Loading NASA weather data...");
    errorMessage.hidden = true;
    setText(errorMessage, "");
    setText(document.getElementById("air-summary"), "--");
    setText(document.getElementById("ground-summary"), "--");
    setText(document.getElementById("pressure-summary"), "--");
    setText(document.getElementById("pressure-trend"), "Across the selected sols · Pa");
    clearSolList(list);

    try {
      if (![3, 5, 7].includes(count)) {
        throw new Error("Choose a report period of 3, 5, or 7 sols.");
      }

      const sols = await fetchMarsWeather(count);
      if (requestId !== latestRequest) {
        return;
      }
      if (sols.length === 0) {
        throw new Error("NASA returned no weather data.");
      }

      const latestSol = sols[0];
      setText(
        document.getElementById("air-summary"),
        formatTemperaturePair(latestSol.airHigh, latestSol.airLow, unit),
      );
      setText(
        document.getElementById("ground-summary"),
        formatTemperaturePair(latestSol.groundHigh, latestSol.groundLow, unit),
      );
      const averagePressure = average(sols.map((sol) => sol.pressure));
      setText(
        document.getElementById("pressure-summary"),
        averagePressure === null ? "--" : `${Math.round(averagePressure)} Pa`,
      );
      setText(
        document.getElementById("pressure-trend"),
        `Average of ${sols.length} sols · latest trend: ${latestSol.pressureTrend || "Unknown"}`,
      );
      setText(timelineTitle, `The last ${sols.length} sols`);
      setText(
        status,
        `Showing ${sols.length} recent sols. Latest: Sol ${latestSol.sol} (${latestSol.earthDate || "date unavailable"}).`,
      );
      setText(document.getElementById("data-state"), "DATA LOADED");
      renderSols(list, sols, unit);
    } catch (error) {
      if (requestId !== latestRequest) {
        return;
      }
      showDashboardError(
        error instanceof Error ? error.message : String(error),
        list,
      );
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    loadWeather();
  });

  loadWeather();
}

function initializeComparison() {
  const form = document.getElementById("comparison-form");
  if (!form) {
    return;
  }

  const period = document.getElementById("mars-period");
  const status = document.getElementById("comparison-status");
  const errorMessage = document.getElementById("comparison-error");
  const previewTitle = document.getElementById("preview-title");
  const comparisonState = document.getElementById("comparison-state");
  const earthDateRange = document.getElementById("earth-date-range");
  let latestRequest = 0;

  async function loadComparison() {
    const requestId = ++latestRequest;
    const count = Number(period.value);
    let matchingDates = [];
    let startDate;
    let endDate;

    setText(status, "Loading Mars weather data...");
    setText(previewTitle, "Preparing matched weather data...");
    setText(comparisonState, "LOADING");
    errorMessage.hidden = true;
    setText(errorMessage, "");
    setText(document.getElementById("earth-temperature"), "--");
    setText(document.getElementById("earth-temperature-note"), "Average high");
    setText(document.getElementById("mars-temperature"), "--");
    setText(document.getElementById("mars-temperature-note"), "Average high");
    if (earthDateRange) {
      earthDateRange.value = "Waiting for Mars dates";
    }

    try {
      if (![3, 5, 7].includes(count)) {
        throw new Error("Choose a Mars report period of 3, 5, or 7 sols.");
      }

      const sols = await fetchMarsWeather(count);
      if (requestId !== latestRequest) {
        return;
      }
      if (sols.length === 0) {
        throw new Error("NASA returned no weather data.");
      }

      matchingDates = sols
        .map((sol) => sol.earthDate)
        .filter(Boolean)
        .sort();
      if (matchingDates.length === 0) {
        throw new Error("Mars observations did not include Earth dates.");
      }

      startDate = matchingDates[0];
      endDate = matchingDates[matchingDates.length - 1];
      const averageHigh = average(sols.map((sol) => sol.airHigh));
      setText(
        document.getElementById("mars-temperature"),
        formatTemperature(averageHigh, "C"),
      );
      setText(
        document.getElementById("mars-temperature-note"),
        `Average high · ${sols.length} sols`,
      );
    } catch (error) {
      if (requestId !== latestRequest) {
        return;
      }
      setText(status, "Mars weather could not be loaded.");
      setText(previewTitle, "Mars weather unavailable");
      setText(comparisonState, "ERROR");
      setText(errorMessage, error instanceof Error ? error.message : String(error));
      errorMessage.hidden = false;
      return;
    }

    if (requestId !== latestRequest) {
      return;
    }
    if (earthDateRange) {
      earthDateRange.value = `${startDate} to ${endDate}`;
    }
    setText(status, "Loading historical Earth weather for the matching dates...");

    try {
      const earthDays = await fetchEarthWeather(startDate, endDate);
      if (requestId !== latestRequest) {
        return;
      }

      const matchingEarthDays = earthDays.filter((day) =>
        matchingDates.includes(day.date),
      );
      const averageEarthHigh = average(
        matchingEarthDays.map((day) => day.earthHigh),
      );
      const averageEarthLow = average(
        matchingEarthDays.map((day) => day.earthLow),
      );
      if (averageEarthHigh === null) {
        throw new Error("Earth weather returned no matching temperature data.");
      }

      setText(
        document.getElementById("earth-temperature"),
        formatTemperature(averageEarthHigh, "C"),
      );
      const lowText =
        averageEarthLow === null
          ? "low unavailable"
          : `low ${formatTemperature(averageEarthLow, "C")}°C`;
      setText(
        document.getElementById("earth-temperature-note"),
        `Average high · ${lowText} · ${matchingEarthDays.length} days`,
      );
      setText(
        previewTitle,
        `Average highs · ${matchingEarthDays.length} matching days`,
      );
      setText(comparisonState, "DATA LOADED");
      setText(
        status,
        `Showing Toronto-area Earth weather and Mars observations from ${startDate} to ${endDate}.`,
      );
    } catch (error) {
      if (requestId !== latestRequest) {
        return;
      }
      setText(status, "Mars data loaded, but Earth weather could not be loaded.");
      setText(document.getElementById("earth-temperature"), "--");
      setText(
        document.getElementById("earth-temperature-note"),
        "Earth weather unavailable",
      );
      setText(previewTitle, "Earth weather unavailable");
      setText(comparisonState, "EARTH ERROR");
      setText(errorMessage, error instanceof Error ? error.message : String(error));
      errorMessage.hidden = false;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    loadComparison();
  });

  loadComparison();
}

initializeDashboard();
initializeComparison();
