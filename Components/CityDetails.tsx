import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, ActivityIndicator, StyleSheet } from 'react-native';

interface CityDetailsProps {
  cityId: number;
  cityName: string;
  apiKey: string;
}

interface ForecastItem {
  dt: number;
  dt_txt: string;
  main?: { temp?: number };
  weather?: { icon?: string; description?: string }[];
}

export default function CityDetails({ cityId, cityName, apiKey }: CityDetailsProps) {
  const [current, setCurrent] = useState<any | null>(null);
  const [forecastList, setForecastList] = useState<ForecastItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!apiKey) {
        setError('API-nyckel saknas!');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const curRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?id=${cityId}&appid=${apiKey}&units=metric&lang=sv`
        );
        const curJson = await curRes.json();
        setCurrent(curJson);

        const fRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?id=${cityId}&appid=${apiKey}&units=metric&lang=sv`
        );
        const fJson = await fRes.json();
        setForecastList(Array.isArray(fJson.list) ? fJson.list : []);
      } catch (err: any) {
        console.error(err);
        setError(String(err.message ?? err));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [cityId, apiKey]);

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} />;
  if (error) return <View style={styles.center}><Text>Fel: {error}</Text></View>;
  if (!current) return <View style={styles.center}><Text>Ingen data att visa</Text></View>;

  const now = new Date();
  const todayDay = now.getDate();
  const tomorrowDay = new Date(now.getTime() + 24 * 60 * 60 * 1000).getDate();

  const today = forecastList.filter(f => new Date(f.dt * 1000).getDate() === todayDay);
  const tomorrow = forecastList.filter(f => new Date(f.dt * 1000).getDate() === tomorrowDay);

  const iconUrl = (icon: string) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{cityName}</Text>
      <Text style={styles.big}>
        {current?.main?.temp != null ? Math.round(current.main.temp) : '–'}°C
      </Text>
      <Text>Vind: {current.wind?.speed ?? '–'} m/s</Text>
      <Text>Fuktighet: {current.main?.humidity ?? '–'}%</Text>

      <View style={{ marginTop: 16 }}>
        <Text style={styles.sectionTitle}>Prognos — Idag</Text>
        {today.length === 0 ? <Text>Ingen prognos</Text> :
          today.map(item => (
            <View key={item.dt} style={styles.row}>
              <Text style={styles.hour}>{new Date(item.dt * 1000).getHours()}:00</Text>
              <Image 
                source={{ uri: item?.weather?.[0]?.icon ? iconUrl(item.weather[0].icon!) : '' }} 
                style={styles.icon} 
              />
              <Text style={styles.temp}>
                {item?.main?.temp != null ? Math.round(item.main.temp) : '–'}°C
              </Text>
            </View>
          ))
        }
      </View>

      <View style={{ marginTop: 16 }}>
        <Text style={styles.sectionTitle}>Prognos — Imorgon</Text>
        {tomorrow.length === 0 ? <Text>Ingen prognos</Text> :
          tomorrow.map(item => (
            <View key={item.dt} style={styles.row}>
              <Text style={styles.hour}>{new Date(item.dt * 1000).getHours()}:00</Text>
              <Image 
                source={{ uri: item?.weather?.[0]?.icon ? iconUrl(item.weather[0].icon!) : '' }} 
                style={styles.icon} 
              />
              <Text style={styles.temp}>
                {item?.main?.temp != null ? Math.round(item.main.temp) : '–'}°C
              </Text>
            </View>
          ))
        }
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '600' },
  big: { fontSize: 36, fontWeight: '700', marginVertical: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  hour: { width: 50 },
  icon: { width: 48, height: 48, marginHorizontal: 8 },
  temp: { fontSize: 16 },
  center: { padding: 16 },
});
