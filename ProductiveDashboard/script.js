// tasks
var tasks = [];
var goals = [];
var plan = {};

// pomodoro stuff
var workMin = 25;
var breakMin = 5;
var secLeft = workMin * 60;
var onBreak = false;
var timerId = null;

// ----------------- PAGE SWITCH -----------------
function openPage(name){
  document.getElementById("homePage").style.display = "none";
  document.getElementById("dock").style.display = "none";
  var pages = document.getElementsByClassName("page");
  for(var i = 0; i < pages.length; i++){
    pages[i].classList.remove("show");
  }
  document.getElementById("page-" + name).classList.add("show");
}

function closePage(){
  var pages = document.getElementsByClassName("page");
  for(var i = 0; i < pages.length; i++){
    pages[i].classList.remove("show");
  }
  document.getElementById("homePage").style.display = "block";
  document.getElementById("dock").style.display = "flex";
}

// ----------------- TODO -----------------
function loadTasks(){
  var data = localStorage.getItem("tasks");
  if(data){
    tasks = JSON.parse(data);
  }
}

function saveTasks(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks(){
  var list = document.getElementById("taskList");
  list.innerHTML = "";
  for(var i = 0; i < tasks.length; i++){
    var li = document.createElement("li");
    if(tasks[i].done){
      li.className = "done";
    }
    var span = document.createElement("span");
    span.innerHTML = tasks[i].text;

    var doneBtn = document.createElement("button");
    doneBtn.innerHTML = "✔";
    doneBtn.onclick = (function(index){
      return function(){
        tasks[index].done = !tasks[index].done;
        saveTasks();
        renderTasks();
      };
    })(i);

    var delBtn = document.createElement("button");
    delBtn.innerHTML = "✕";
    delBtn.onclick = (function(index){
      return function(){
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      };
    })(i);

    li.appendChild(doneBtn);
    li.appendChild(span);
    li.appendChild(delBtn);
    list.appendChild(li);
  }
}

function addTask(){
  var box = document.getElementById("taskInput");
  var val = box.value.trim();
  if(val == ""){
    return;
  }
  tasks.push({ text: val, done: false });
  saveTasks();
  renderTasks();
  box.value = "";
}

// ----------------- GOALS -----------------
function loadGoals(){
  var data = localStorage.getItem("goals");
  if(data){
    goals = JSON.parse(data);
  }
}

function saveGoals(){
  localStorage.setItem("goals", JSON.stringify(goals));
}

function renderGoals(){
  var list = document.getElementById("goalList");
  list.innerHTML = "";
  var count = 0;
  for(var i = 0; i < goals.length; i++){
    if(goals[i].done){
      count++;
    }
    var li = document.createElement("li");
    if(goals[i].done){
      li.className = "done";
    }
    var span = document.createElement("span");
    span.innerHTML = goals[i].text;

    var doneBtn = document.createElement("button");
    doneBtn.innerHTML = "✔";
    doneBtn.onclick = (function(index){
      return function(){
        goals[index].done = !goals[index].done;
        saveGoals();
        renderGoals();
      };
    })(i);

    var delBtn = document.createElement("button");
    delBtn.innerHTML = "✕";
    delBtn.onclick = (function(index){
      return function(){
        goals.splice(index, 1);
        saveGoals();
        renderGoals();
      };
    })(i);

    li.appendChild(doneBtn);
    li.appendChild(span);
    li.appendChild(delBtn);
    list.appendChild(li);
  }
  document.getElementById("goalText").innerHTML = count + " of " + goals.length + " done";
}

function addGoal(){
  var box = document.getElementById("goalInput");
  var val = box.value.trim();
  if(val == ""){
    return;
  }
  goals.push({ text: val, done: false });
  saveGoals();
  renderGoals();
  box.value = "";
}

// ----------------- PLANNER -----------------
function loadPlan(){
  var data = localStorage.getItem("plan");
  if(data){
    plan = JSON.parse(data);
  }
}

function savePlan(){
  localStorage.setItem("plan", JSON.stringify(plan));
}

function renderPlanner(){
  var box = document.getElementById("plannerBox");
  box.innerHTML = "";
  for(var h = 0; h < 24; h++){
    var row = document.createElement("div");
    row.className = "plannerRow";

    var timeLabel = document.createElement("span");
    var hh = h;
    var ampm = "AM";
    if(h == 0){ hh = 12; }
    if(h > 12){ hh = h - 12; ampm = "PM"; }
    if(h == 12){ ampm = "PM"; }
    timeLabel.innerHTML = hh + ":00 " + ampm;

    var input = document.createElement("input");
    input.type = "text";
    input.value = plan[h] ? plan[h] : "";
    input.setAttribute("data-hour", h);
    input.oninput = function(){
      var hr = this.getAttribute("data-hour");
      plan[hr] = this.value;
      savePlan();
    };

    row.appendChild(timeLabel);
    row.appendChild(input);
    box.appendChild(row);
  }
}

// ----------------- POMODORO -----------------
function updateTimerDisplay(){
  var m = Math.floor(secLeft / 60);
  var s = secLeft % 60;
  if(s < 10){ s = "0" + s; }
  if(m < 10){ m = "0" + m; }
  document.getElementById("timeLeft").innerHTML = m + ":" + s;
  if(onBreak){
    document.getElementById("sessionText").innerHTML = "Break";
  } else {
    document.getElementById("sessionText").innerHTML = "Work Session";
  }
}

function tickTimer(){
  secLeft = secLeft - 1;
  if(secLeft <= 0){
    onBreak = !onBreak;
    if(onBreak){
      secLeft = breakMin * 60;
    } else {
      secLeft = workMin * 60;
    }
    alert("Time's up!");
  }
  updateTimerDisplay();
}

function startTimer(){
  if(timerId != null){
    clearInterval(timerId);
    timerId = null;
    document.getElementById("startBtn").innerHTML = "Start";
  } else {
    timerId = setInterval(tickTimer, 1000);
    document.getElementById("startBtn").innerHTML = "Pause";
  }
}

function resetTimer(){
  clearInterval(timerId);
  timerId = null;
  onBreak = false;
  secLeft = workMin * 60;
  document.getElementById("startBtn").innerHTML = "Start";
  updateTimerDisplay();
}

// ----------------- QUOTE -----------------
var backupQuotes = [
  "Small steps every day add up.",
  "Discipline beats motivation.",
  "Just start, even if it is messy.",
  "One task at a time.",
  "Progress, not perfection."
];

function getQuote(){
  document.getElementById("quoteBox").innerHTML = "Loading...";
  document.getElementById("quoteBy").innerHTML = "";

  fetch("https://api.quotable.io/random")
    .then(function(res){
      return res.json();
    })
    .then(function(data){
      document.getElementById("quoteBox").innerHTML = data.content;
      document.getElementById("quoteBy").innerHTML = "- " + data.author;
    })
    .catch(function(err){
      var r = Math.floor(Math.random() * backupQuotes.length);
      document.getElementById("quoteBox").innerHTML = backupQuotes[r];
      document.getElementById("quoteBy").innerHTML = "- Unknown";
    });
}

// ----------------- CLOCK -----------------
function updateClock(){
  var now = new Date();
  var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  var dateStr = now.getDate() + " " + months[now.getMonth()] + ", " + now.getFullYear();

  var h = now.getHours();
  var ampm = "AM";
  if(h >= 12){ ampm = "PM"; }
  var h12 = h % 12;
  if(h12 == 0){ h12 = 12; }
  var min = now.getMinutes();
  var sec = now.getSeconds();
  if(min < 10){ min = "0" + min; }
  if(sec < 10){ sec = "0" + sec; }

  var timeStr = days[now.getDay()] + ", " + h12 + ":" + min + ":" + sec + " " + ampm;

  document.getElementById("dateText").innerHTML = dateStr;
  document.getElementById("timeText").innerHTML = timeStr;
}

// ----------------- DAY / NIGHT -----------------
function updateScene(){
  var h = new Date().getHours();
  if(h < 12){
    document.documentElement.setAttribute("data-scene", "day");
  } else {
    document.documentElement.setAttribute("data-scene", "night");
  }
}

// ----------------- THEME -----------------
function toggleTheme(){
  var current = document.documentElement.getAttribute("data-theme");
  var next = "light";
  if(current == "light"){
    next = "dark";
  }
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
}

// ----------------- WEATHER -----------------
var weatherWords = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Foggy",
  51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
  61: "Slight rain", 63: "Rain", 65: "Heavy rain",
  71: "Slight snow", 73: "Snow", 75: "Heavy snow",
  80: "Patchy rain nearby", 81: "Rain showers", 82: "Heavy showers",
  95: "Thunderstorm"
};

function showWeather(lat, lon, place){
  var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code";

  fetch(url)
    .then(function(res){
      return res.json();
    })
    .then(function(data){
      var c = data.current;
      document.getElementById("tempText").innerHTML = Math.round(c.temperature_2m) + "°C";
      var text = weatherWords[c.weather_code];
      if(!text){ text = "Weather update"; }
      document.getElementById("condText").innerHTML = text;
      document.getElementById("heatText").innerHTML = Math.round(c.apparent_temperature) + "°C";
      document.getElementById("humText").innerHTML = Math.round(c.relative_humidity_2m) + "%";
      document.getElementById("windText").innerHTML = Math.round(c.wind_speed_10m) + " km/h";
      document.getElementById("placeText").innerHTML = place;
    })
    .catch(function(err){
      document.getElementById("condText").innerHTML = "Weather not available";
      document.getElementById("placeText").innerHTML = place;
    });
}

function getPlaceName(lat, lon, callback){
  var url = "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat + "&longitude=" + lon + "&localityLanguage=en";
  fetch(url)
    .then(function(res){
      return res.json();
    })
    .then(function(data){
      var city = data.city ? data.city : "Your location";
      var code = data.principalSubdivisionCode;
      var abbr = "";
      if(code && code.indexOf("-") > -1){
        abbr = code.split("-")[1];
      }
      if(abbr){
        callback(city + "(" + abbr + ")");
      } else {
        callback(city);
      }
    })
    .catch(function(err){
      callback("Your location");
    });
}

function startWeather(){
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(function(pos){
      var lat = pos.coords.latitude;
      var lon = pos.coords.longitude;
      getPlaceName(lat, lon, function(place){
        showWeather(lat, lon, place);
      });
    }, function(){
      showWeather(21.2514, 81.6296, "Raipur(CG)");
    });
  } else {
    showWeather(21.2514, 81.6296, "Raipur(CG)");
  }
}

// ----------------- START EVERYTHING -----------------
window.onload = function(){
  loadTasks();
  renderTasks();

  loadGoals();
  renderGoals();

  loadPlan();
  renderPlanner();

  updateTimerDisplay();

  getQuote();

  startWeather();

  updateClock();
  setInterval(updateClock, 1000);

  updateScene();
  setInterval(updateScene, 60000);

  document.getElementById("themeBtn").onclick = toggleTheme;
};