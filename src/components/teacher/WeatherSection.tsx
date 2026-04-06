import { useEffect, useState } from "react";

export interface CurrentWeather {
    location: {
        name: string;
        country: string;
    };
    current: {
        temp_c: number;
        condition: {
            text: string;
            icon: string;
        };
        feelslike_c: number;
        humidity: number;
        wind_kph: number;
        pressure_mb: number;
    };
}



export default function WeatherSection({ city }: { city: string }) {
    const [weather, setWeather] = useState<CurrentWeather>({} as CurrentWeather);
    const apiKey = import.meta.env.VITE_WEATHER_API_KEY;


    useEffect(() => {
        fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}&aqi=no`)
            .then((res) => res.json())
            .then((data) => setWeather(data))
            .catch((err) => console.error(err));
    }, [city]);

    if (!weather.location || !weather.current || !weather.current.condition) return <p>Loading...</p>;

    return (
        <div className="flex flex-col items-center bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 p-8 rounded-2xl shadow-xl text-white w-full max-w-sm mx-auto">
            <div className="flex items-center justify-between w-full mb-6">
                <div>
                    <h2 className="text-3xl font-bold">{weather.location.name}</h2>
                    <p className="text-blue-100">{weather.location.country}</p>
                </div>
                <img className="w-20 h-20 drop-shadow-lg" src={weather.current.condition.icon} alt="weather icon" />
            </div>
            <div className="text-center mb-6">
                <p className="text-6xl font-extrabold tracking-tight">{weather.current.temp_c}°</p>
                <p className="text-xl mt-2 capitalize">{weather.current.condition.text}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full text-center">
                {/* Feels Like */}
                <div className="bg-green-500 bg-opacity-30 rounded-lg p-3 shadow-sm">
                    <p className="text-sm text-white opacity-90">Feels Like</p>
                    <p className="text-lg font-bold text-white">{weather.current.feelslike_c}°</p>
                </div>

                {/* Humidity */}
                <div className="bg-green-500 bg-opacity-30 rounded-lg p-3 shadow-sm">
                    <p className="text-sm text-white opacity-90">Humidity</p>
                    <p className="text-lg font-bold text-white">{weather.current.humidity}%</p>
                </div>

                {/* Wind Speed */}
                <div className="bg-green-500 bg-opacity-30 rounded-lg p-3 shadow-sm">
                    <p className="text-sm text-white opacity-90">Wind</p>
                    <p className="text-lg font-bold text-white">{weather.current.wind_kph} km/h</p>
                </div>

                {/* Atmospheric Pressure */}
                <div className="bg-green-500 bg-opacity-30 rounded-lg p-3 shadow-sm">
                    <p className="text-sm text-white opacity-90">Pressure</p>
                    <p className="text-lg font-bold text-white">{weather.current.pressure_mb} mb</p>
                </div>
            </div>
        </div>
    );

}
