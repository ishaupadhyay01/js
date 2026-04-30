
// const user = {
//     username: "isha",
//     email : "isha123",
//     getuserdetail: function (){
//         // console.log("i am isha ")
//         console.log(`username : ${this.username}`);
//     }
// }
// console.log(user.username);
// console.log(user.getuserdetail())
// function user(username,email,islogin){
//     this.username = username;
//     this.email = email;
//     this.islogin = islogin
//     return this
// }
// const userone = user("isha", "ish234", true)
// console.log(userone);
// class user {
//     constructor(email,password){
//         this.email = email;
//         this.password = password;
//     }
//     get password(){
//         return this._password.toUpperCase()
//     }
//     set password(value){
//         this._password = value;
//     }
// }
// const isha = new user("isha123", "abc");
// console.log(isha.password);
  

// const user = {
//     _email: 'isha234',
//     _password: "abcd",
//     get email (){
//         return this._email.toUpperCase()
//     },
//     set email(value){
//         this._email = value;
//     }
// }
// const tea = Object.create(user)
// console.log(tea.email);


// stock market dashboard

const apiKey = "D9CEFGC57XZ2C6XH";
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

async function fetchStock(symbol) {
  try {
    const res = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
    );
    const data = await res.json();
    const quote = data["Global Quote"];

    const price = parseFloat(quote["05. price"]);
    const change = parseFloat(quote["09. change"]);
    const percent = quote["10. change percent"];

    stockInfo.innerHTML = `
      <h2>${symbol}</h2>
      <p>Price: $${price.toFixed(2)}</p>
      <p style="color:${change >= 0 ? "lime" : "red"}">
        Change: ${change} (${percent})
      </p>
      <button onclick="addToWatchlist('${symbol}')">Add to Watchlist</button>
    `;

  } catch (err) {
    stockInfo.innerHTML = "Error fetching data";
  }
}

async function fetchChart(symbol) {
  const res = await fetch(
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`
  );
  const data = await res.json();
  const timeSeries = data["Time Series (Daily)"];

  const labels = [];
  const prices = [];

  for (let date in timeSeries) {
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

/* WATCHLIST */
function addToWatchlist(symbol) {
  let list = JSON.parse(localStorage.getItem("watchlist")) || [];
  if (!list.includes(symbol)) {
    list.push(symbol);
    localStorage.setItem("watchlist", JSON.stringify(list));
    renderWatchlist();
  }
}

function renderWatchlist() {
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

/* PORTFOLIO */
document.getElementById("addPortfolio").addEventListener("click", () => {
  const quantity = document.getElementById("quantity").value;
  if (!quantity || !currentSymbol) return;

  const portfolio = {
    symbol: currentSymbol,
    quantity: quantity
  };

  localStorage.setItem("portfolio", JSON.stringify(portfolio));
  portfolioData.innerHTML = `
    <p>${currentSymbol} - ${quantity} shares</p>
  `;
});

/* DARK MODE */
toggleTheme.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
});

/* AUTO REFRESH */
setInterval(() => {
  if (currentSymbol) fetchStock(currentSymbol);
}, 60000);