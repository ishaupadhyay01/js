const url =
	'https://api.openweathermap.org/data/2.5/weather';
const apiKey =
	'f00c38e0279b7bc85480c3fe775d518c';
    document.addEventListener("DOMContentLoaded", function(){
        weatherFn('noida');
    });
    async function  weatherFn(cName) {
        const temp = `${url}?q=${cName}&appid=${apiKey}&units=metric`;
        try {
            const res = await fetch(temp);
            const data = await res.json();
            if(res.ok){
                weatherShowFn(data);
            }
            else {
                alert('City does not found')
            }
        }
        catch(error){
            console.log('Eroor in fetching the data', error);

        }
    }
function weatherShowFn(data){
  document.getElementById('city-name').textContent = data.name;
  document.getElementById('date').textContent = new Date().toLocaleString();
  document.getElementById('temperature').textContent = data.main.temp + "C";
  document.getElementById('description').textContent = data.weather[0].description;
  document.getElementById('wind-speed').textContent = `Wind Speed: ${data.wind.speed} m/s`;
  const iconCode = data.weather[0].icon;
  document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
	$('#weather-info').fadeIn();
}