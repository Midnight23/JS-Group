// Josh Shears

const API_URL =
  "https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json";

const EARTH_API_URL =
  "https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=43.7243&longitude=-79.6055&daily=temperature_2m_max,temperature_2m_min&timezone=auto";

function toNumber(value) {
  if (value === undefined || value === null || value === "--" || value === "") {
    return null;
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return null;
  }
  return number;
}

export function daylightLength(sunrise, sunset) {
  if (!sunrise || !sunset) {
    return null;
  }
  const riseParts = sunrise.split(":");
  const setParts = sunset.split(":");

  const riseHour = Number(riseParts[0]);
  const riseMinute = Number(riseParts[1]);
  const setHour = Number(setParts[0]);
  const setMinute = Number(setParts[1]);
  const minutes = setHour * 60 + setMinute - (riseHour * 60 + riseMinute);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }
  const leftover = minutes % 60;
  const hours = (minutes - leftover) / 60;
  return `${hours}h ${leftover}m`;
}

export function normalizeSol(raw) {
  return {
    sol: toNumber(raw.sol),
    earthDate: raw.terrestrial_date,
    airHigh: toNumber(raw.max_temp),
    airLow: toNumber(raw.min_temp),
    groundHigh: toNumber(raw.max_gts_temp),
    groundLow: toNumber(raw.min_gts_temp),
    pressure: toNumber(raw.pressure),
    pressureTrend: raw.pressure_string || "Unknown",
    sky: raw.atmo_opacity || "Unknown",
    uv: raw.local_uv_irradiance_index || "Unknown",
    month: raw.season || "Unknown",
    sunrise: raw.sunrise,
    sunset: raw.sunset,
    daylight: daylightLength(raw.sunrise, raw.sunset),
  };
}

export async function fetchMarsWeather(count = 7) {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    const data = await response.json();
    if (!data.soles || data.soles.length === 0) {
      throw new Error("NASA returned no weather data");
    }
    return data.soles
      .map(normalizeSol)
      .sort((a, b) => b.sol - a.sol)
      .slice(0, count);
  } catch (error) {
    throw new Error(
      `Could not load Mars weather: ${error.message}`,
      { cause: error },
    );
  }
}

//If want date range, put in ("2026-08-19", "2026-08-25") or for single day ("2026-08-19", "2026-08-19") replace with dates wanted
export async function fetchEarthWeather(startDate, endDate) {
  try {
    if (!startDate || !endDate) {
      throw new Error("A start and end date are needed");
    }
    const response = await fetch(
      `${EARTH_API_URL}&start_date=${startDate}&end_date=${endDate}`,
    );
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    const data = await response.json();
    if (!data.daily || !data.daily.time) {
      throw new Error("No Earth weather data returned");
    }

    const days = [];
    for (let i = 0; i < data.daily.time.length; i++) {
      days.push({
        date: data.daily.time[i],
        earthHigh: toNumber(data.daily.temperature_2m_max[i]),
        earthLow: toNumber(data.daily.temperature_2m_min[i]),
      });
    }
    return days;
  } catch (error) {
    throw new Error(
      `Could not load Earth weather: ${error.message}`,
      { cause: error },
    );
  }
}
