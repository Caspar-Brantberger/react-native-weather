import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import CityDetails from './Components/CityDetails';
import { OPENWEATHER_API_KEY } from './config';

type City = { id: number; name: string };

const cities: City[] = [
  { id: 2673730, name: 'Stockholm' },
  { id: 2711537, name: 'Göteborg' },
  { id: 2692969, name: 'Malmö' },
];

export default function App() {
  const [weatherData, setWeatherData] = useState<{ [key: number]: any }>({});
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!OPENWEATHER_API_KEY) {
        console.warn('API-nyckel saknas!');
        setLoading(false);
        return;
      }

      try {
        const data: { [key: number]: any } = {};
        await Promise.all(
          cities.map(async (city) => {
            const res = await fetch(
              `https://api.openweathermap.org/data/2.5/weather?id=${city.id}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=sv`
            );
            const json = await res.json();
            data[city.id] = json;
          })
        );
        setWeatherData(data);
      } catch (err) {
        console.error('Error fetching weather data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} />;

  if (selectedCity) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <TouchableOpacity onPress={() => setSelectedCity(null)} style={styles.backButton}>
            <Text style={{ color: '#fff' }}>← Tillbaka</Text>
          </TouchableOpacity>
          <CityDetails cityId={selectedCity.id} cityName={selectedCity.name} apiKey={OPENWEATHER_API_KEY} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Världens bästa väderapp</Text>
      <FlatList
        data={cities}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const w = weatherData[item.id];
          return (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedCity(item)}>
              <Text style={styles.cityName}>{item.name}</Text>
              <Text>Temperatur: {w?.main?.temp ?? '–'}°C</Text>
              <Text style={{ color: '#555' }}>Väder: {w?.weather?.[0]?.description ?? '–'}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 12 },
  card: { padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, marginBottom: 8 },
  cityName: { fontSize: 18, fontWeight: '600' },
  backButton: { padding: 10, backgroundColor: '#007AFF', borderRadius: 6, marginBottom: 12, alignItems: 'center' },
});
