const apiKey = "610a1fff857a492ca1482127253006"; // Replace with your real API key

const getWeatherBtn = document.getElementById("getWeatherBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

getWeatherBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();

  if (city === "") {
    weatherResult.textContent = "Please enter a city name.";
    return;
  }

  const apiUrl = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(city)}`;

  fetch(apiUrl)
    .then(response => {
      if (!response.ok) {
        throw new Error("City not found.");
      }
      return response.json();
    })
    .then(data => {
      const temp = data.current.temp_c;
      const condition = data.current.condition.text;
      weatherResult.textContent = `The weather in ${city} is ${temp}°C (${condition})`;
    })
    .catch(error => {
      weatherResult.textContent = error.message;
    });
});
