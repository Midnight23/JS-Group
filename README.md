## Mars Weather Station

Josh Shears
Praise Olaniyi

## Project Ownership

| Member         | Files                                             | Work completed                                                                                                              |
| -------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Josh Shears    | `api.js`                                          | NASA Mars weather data and Open-Meteo Earth weather data functions.                                                         |
| Josh Shears    | `rover.html`, `mars-api.html`, `earth-api.html`   | Mars rover page and documentation pages for the two APIs, each with an HTML table.                                          |
| Josh Shears    | `contact.html`, `contact.js`                      | Contact form and its JavaScript validation (required fields, number in range, specific value).                              |
| Praise Olaniyi | `mars-weather.html`, `compare.html`, `styles.css` | Page structure, forms, and shared visual design.                                                                            |
| Praise Olaniyi | `app.js`                                          | Connects the APIs to the pages, displays weather, saves observations, handles errors, and defines the saved-report classes. |

## Description

A weather application for the planet Mars, tracking weather for the past 7 days.
Problem Statement: To track weather on another potential habitable planet in our solar system, and to better understand how weather differs between Earth and Mars

## Objectives

o Let the user look up Mars weather for the past 7 days (sols)

o Show each day’s high, low pressure and sky condition in a card that is easy to read

o Pull the data live from NASA via JSON, and show a clear message if the request fails (data not available requested by user, API error)

o Let the user filter the Mars report and save observations they want to revisit.

o Put the code on GitHub, each member owns work they wrote

## Key Features

o User Interface: Six linked pages: Sol report, Earth comparison, Mars rover, Mars API, Earth API and Contact. The report form lets users choose 3, 5, or 7 sols and Celsius or Fahrenheit.

o Core Functionalities: Observation cards show the sol number and Earth date, air and ground temperatures, pressure, sky condition, UV level, Martian month, sunrise and sunset, and daylight length.

o Summary: The report shows the latest sol's air and ground temperatures and the average pressure across the selected sols.

o Saved Observations: Save a sol from its card and remove it from the saved list. Saved observations remain in the browser after the page is reloaded.

o JavaScript Concepts: The project uses modules, array methods, JSON parsing and stringifying, the spread operator, and reduce for the pressure average. It also uses async/await with try...catch, two classes with inheritance, and event delegation for dynamically created Save and Remove buttons.

o Collaboration: The code lives in a shared GitHub repository, with one file per member so the work stays separate.

## API

o NASA Curiosity (MSL) weather API:
[NASA Mars weather feed](https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json)

o Documentation:
[NASA MSL weather](https://mars.nasa.gov/msl/weather/)

o Historical Earth weather API (Open-Meteo):
[Open-Meteo historical forecast API](https://historical-forecast-api.open-meteo.com/v1/forecast)

o Documentation:
[Open-Meteo API documentation](https://open-meteo.com/en/docs/historical-forecast-api)

The Earth API requires no key and currently uses fixed coordinates in the
Toronto area. It requests the same calendar dates as the selected Mars sols.

## Run locally

Run `mars-weather.html` with the VS Code Live Server extension. The pages use
JavaScript modules, so open them through Live Server instead of as local files:

1. Open the project folder in VS Code.
2. Right-click `mars-weather.html` and choose **Open with Live Server**.

You can open any of the other pages (`compare.html`, `rover.html`, `mars-api.html`, `earth-api.html`, `contact.html`) the same way.
