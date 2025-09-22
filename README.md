# Weather App

This is a mobile app built with **React Native** and **TypeScript** that fetches weather data from the **OpenWeatherMap API**.

## Features
- List of selected cities with current temperature.
- Tap a city to view detailed weather information:
  - Temperature
  - Wind speed
  - Humidity
  - Hourly forecast for today and tomorrow
- Secure handling of API key via local `config.ts`.

## Technologies
- React Native + TypeScript
- Expo
- Fetch API (no third-party state or UI libraries)

## Installation
1. Clone the repo: `git clone <repo-url>`
2. Install dependencies: `npm install`
3. Create `config.ts` with your OpenWeatherMap API key.
4. Start the app: `npm start` (or `npm run web` for browser preview)

## Note
- API key is **not included** in the repo for security reasons.
