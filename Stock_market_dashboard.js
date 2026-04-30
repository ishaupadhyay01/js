const apiKey = "OAQ2WXDSZJJ72OOK";
const stockInfo = document.getElementById("stockInfo");
const symbolInput = document.getElementById("symbolInput");
const searchBtn = document.getElementById("searchBtn");
const toggleTheme = document.getElementById("toggleTheme");
const watchlistUI = document.getElementById("watchlist");
const portfolioData = document.getElementById("portfolioData");

let currentSymbol = "";
let chart;

searchBtn.addEventListener("click", () => {
const symbol = symbolInput.value.toUpperCase();
currentSymbol = symbol;
fetchStock(symbol);
fetchChart(symbol);
});

async function fetchStock(symbol){
  try {
  const res = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`);
  const data = await res.json();
  const quote = data["Global Quote"];
  const price = parseFloat(quote["05. price"]);
  const change = parseFloat(quote["09. change"]);
  const percent = quote["10. change percent"];
  stockInfo.innerHTML = `
  <h2> ${symbol} </h2>
  <p> price: $ ${price.toFixed(2)} </p>
  <p  style = "color: ${change >=0 ? "lime" : "red"}">
  change : ${change} (${percent})
  </p> 
  <button onclick="addToWatchlist('${symbol}')">Add to Watchlist</button>
  `;
} catch(err){
  stockInfo.innerHTML = "Error fetching data";
}
}


async function fetchChart(symbol) {
  const res = await fetch(`https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`
  );
  const data =  await res.json();
  const timeSeries = data["Time Series (Daily)"];
  const labels = [];
  const prices = [];
  for( let date in timeSeries){
    labels.push(date);
    prices.push(timeSeries[date]["4. close"]);
  }
  labels.reverse();
  prices.reverse();
 
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("stockChart"), {
  type: "line",
  data: {
    labels: labels.slice(-30),
    datasets: [{
      label: symbol,
      data: prices.slice(-30),
      borderColor: "lime",
      fill: false
    }]
  }
  });
}
function addToWatchlist(symbol){
  let list = JSON.parse(localStorage.getItem("watchlist")) || [];
  if(!list.includes(symbol)){
    list.push(symbol);
    localStorage.setItem("watchlist", JSON.stringify(list));
    renderWatchlist();
  }
}
function renderWatchlist(){
  watchlistUI.innerHTML = "";
  let list = JSON.parse(localStorage.getItem("watchlist")) || [];
  list.forEach(symbol => {
    const li = document.createElement("li");
    li.textContent = symbol;
    li.onclick = () => fetchStock(symbol);
    watchlistUI.appendChild(li);
    
  });
}
renderWatchlist();

document.getElementById("addPortfolio").addEventListener("click", () => {
const quantity = document.getElementById("quantity").value;
if(!quantity || !currentSymbol) return;
const portfolio = {
  symbol: currentSymbol,
  quantity: quantity
};
localStorage.setItem("portfolio", JSON.stringify(portfolio));
portfolioData.innerHTML = `
<p>${currentSymbol} = ${quantity} shares </p>
`;
});

toggleTheme.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  
});
setInterval( () =>{
if(currentSymbol) fetchStock(currentSymbol);
}, 60000);




