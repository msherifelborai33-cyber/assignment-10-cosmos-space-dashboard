// WRITE YOUR JS CODE HERE


var API_KEY = "wjGh6LFDjHGQMMmwHHhCkTGrBrqL6gwMzpMPKkTg";
var APOD_URL = "https://api.nasa.gov/planetary/apod?api_key=" + API_KEY + "&thumbs=true";
var LAUNCHES_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
var PLANETS_URL = "https://solar-system-opendata-proxy.vercel.app/api/planets";

var planetColors = {
  mercury: "#eab308",
  venus: "#f97316",
  earth: "#3b82f6",
  mars: "#ef4444",
  jupiter: "#fb923c",
  saturn: "#facc15",
  uranus: "#06b6d4",
  neptune: "#2563eb",
};

var allPlanets = [];
var currentApod = null;

function byId(id) {
  return document.getElementById(id);
}

function formatNumber(number, digits) {
  return Number(number).toLocaleString("en-US", { maximumFractionDigits: digits });
}

function formatDate(dateString, monthType) {
  var date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    month: monthType,
    day: "numeric",
    year: "numeric",
  });
}

var navLinks = document.querySelectorAll(".nav-link");
var sections = document.querySelectorAll(".app-section");

function showSection(name) {
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].dataset.section === name) {
      sections[i].classList.remove("hidden");
    } else {
      sections[i].classList.add("hidden");
    }
  }

  for (var j = 0; j < navLinks.length; j++) {
    if (navLinks[j].dataset.section === name) {
      navLinks[j].classList.remove("text-slate-300", "hover:bg-slate-800");
      navLinks[j].classList.add("bg-blue-500/10", "text-blue-400");
    } else {
      navLinks[j].classList.remove("bg-blue-500/10", "text-blue-400");
      navLinks[j].classList.add("text-slate-300", "hover:bg-slate-800");
    }
  }
}

for (var i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (event) {
    event.preventDefault();
    showSection(this.dataset.section);
    byId("sidebar").classList.remove("sidebar-open");
    window.scrollTo(0, 0);
  });
}

byId("sidebar-toggle").addEventListener("click", function () {
  byId("sidebar").classList.toggle("sidebar-open");
});

function showApod(data) {
  currentApod = data;

  if (data.media_type === "video") {
    byId("apod-image").src = data.thumbnail_url || "./assets/images/placeholder.webp";
  } else {
    byId("apod-image").src = data.url;
  }

  byId("apod-image").alt = data.title;
  byId("apod-title").textContent = data.title;
  byId("apod-explanation").textContent = data.explanation;
  byId("apod-date").textContent = "Astronomy Picture of the Day - " + formatDate(data.date, "long");
  byId("apod-date-detail").innerHTML = '<i class="far fa-calendar mr-2"></i>' + data.date;
  byId("apod-date-info").textContent = data.date;
  byId("apod-media-type").textContent = data.media_type === "video" ? "Video" : "Image";

  if (data.copyright) {
    byId("apod-copyright").textContent = "© " + data.copyright.trim();
  } else {
    byId("apod-copyright").textContent = "Public Domain";
  }

  byId("apod-date-input").value = data.date;
  byId("apod-date-input").nextElementSibling.textContent = formatDate(data.date, "short");
}

async function loadApod(date) {
  var url = APOD_URL;
  if (date) {
    url = url + "&date=" + date;
  }

  byId("apod-loading").classList.remove("hidden");
  byId("apod-image").classList.add("hidden");

  try {
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }
    var data = await response.json();
    showApod(data);
  } catch (error) {
    byId("apod-title").textContent = "Could not load the image";
    byId("apod-explanation").textContent = error.message;
  }

  byId("apod-loading").classList.add("hidden");
  byId("apod-image").classList.remove("hidden");
}

var today = new Date().toISOString().slice(0, 10);
byId("apod-date-input").max = today;

byId("load-date-btn").addEventListener("click", function () {
  var date = byId("apod-date-input").value;
  if (date) {
    loadApod(date);
  }
});

byId("today-apod-btn").addEventListener("click", function () {
  loadApod();
});

byId("apod-date-input").addEventListener("change", function () {
  byId("apod-date-input").nextElementSibling.textContent = formatDate(this.value, "short");
});

document.querySelector("#apod-image-container button").addEventListener("click", function () {
  if (currentApod) {
    window.open(currentApod.hdurl || currentApod.url, "_blank");
  }
});

function getLaunchInfo(launch) {
  var net = new Date(launch.net);
  var days = Math.ceil((net - new Date()) / 86400000);
  if (days < 0) {
    days = 0;
  }

  var provider = "Unknown";
  if (launch.launch_service_provider) {
    provider = launch.launch_service_provider.name;
  }

  var rocket = "Unknown";
  if (launch.rocket && launch.rocket.configuration) {
    rocket = launch.rocket.configuration.name;
  }

  var location = "Unknown";
  var country = "Unknown";
  if (launch.pad) {
    location = launch.pad.location ? launch.pad.location.name : launch.pad.name;
    country = launch.pad.country ? launch.pad.country.name : "Unknown";
  }

  var description = "No description available.";
  if (launch.mission && launch.mission.description) {
    description = launch.mission.description;
  }

  var image = "";
  if (launch.image && launch.image.image_url) {
    image = launch.image.image_url;
  }

  return {
    name: launch.name,
    status: launch.status ? launch.status.abbrev : "N/A",
    provider: provider,
    rocket: rocket,
    location: location,
    country: country,
    description: description,
    image: image,
    days: days,
    date: net.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
    time: net.toISOString().slice(11, 16) + " UTC",
  };
}

function smallBadgeColor(status) {
  if (status === "Go") return "bg-green-500/90";
  if (status === "TBC") return "bg-yellow-500/90";
  if (status === "TBD") return "bg-blue-500/90";
  return "bg-slate-500/90";
}

function bigBadgeColor(status) {
  if (status === "Go") return "bg-green-500/20 text-green-400";
  if (status === "TBC") return "bg-yellow-500/20 text-yellow-400";
  if (status === "TBD") return "bg-blue-500/20 text-blue-400";
  return "bg-slate-500/20 text-slate-300";
}

function showFeaturedLaunch(info) {
  var imageHtml = '<i class="fas fa-rocket text-9xl text-slate-700/50"></i>';
  if (info.image) {
    imageHtml = '<img class="w-full h-full min-h-[400px] object-cover" src="' + info.image + '" alt="' + info.name + '" />';
  }

  byId("featured-launch").innerHTML =
    '<div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">' +
    '<div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">' +
    '<div class="flex flex-col justify-between">' +
    "<div>" +
    '<div class="flex items-center gap-3 mb-4">' +
    '<span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"><i class="fas fa-star"></i> Featured Launch</span>' +
    '<span class="px-4 py-1.5 ' + bigBadgeColor(info.status) + ' rounded-full text-sm font-semibold">' + info.status + "</span>" +
    "</div>" +
    '<h3 class="text-3xl font-bold mb-3 leading-tight">' + info.name + "</h3>" +
    '<div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">' +
    '<div class="flex items-center gap-2"><i class="fas fa-building"></i><span>' + info.provider + "</span></div>" +
    '<div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>' + info.rocket + "</span></div>" +
    "</div>" +
    '<div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">' +
    '<i class="fas fa-clock text-2xl text-blue-400"></i>' +
    '<div><p class="text-2xl font-bold text-blue-400">' + info.days + '</p><p class="text-xs text-slate-400">Days Until Launch</p></div>' +
    "</div>" +
    '<div class="grid xl:grid-cols-2 gap-4 mb-6">' +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i> Launch Date</p><p class="font-semibold">' + info.date + "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i> Launch Time</p><p class="font-semibold">' + info.time + "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i> Location</p><p class="font-semibold text-sm">' + info.location + "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i> Country</p><p class="font-semibold">' + info.country + "</p></div>" +
    "</div>" +
    '<p class="text-slate-300 leading-relaxed mb-6">' + info.description + "</p>" +
    "</div>" +
    "</div>" +
    '<div class="relative"><div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">' +
    '<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800">' + imageHtml + "</div>" +
    '<div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>' +
    "</div></div>" +
    "</div></div>";
}

function launchCardHtml(info) {
  var imageHtml = '<i class="fas fa-rocket text-5xl text-slate-700"></i>';
  if (info.image) {
    imageHtml = '<img class="w-full h-full object-cover" src="' + info.image + '" alt="' + info.name + '" />';
  }

  return (
    '<div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">' +
    '<div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">' +
    imageHtml +
    '<div class="absolute top-3 right-3"><span class="px-3 py-1 ' + smallBadgeColor(info.status) + ' text-white backdrop-blur-sm rounded-full text-xs font-semibold">' + info.status + "</span></div>" +
    "</div>" +
    '<div class="p-5">' +
    '<div class="mb-3">' +
    '<h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">' + info.name + "</h4>" +
    '<p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i> ' + info.provider + "</p>" +
    "</div>" +
    '<div class="space-y-2 mb-4">' +
    '<div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">' + info.date + "</span></div>" +
    '<div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">' + info.time + "</span></div>" +
    '<div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">' + info.rocket + "</span></div>" +
    '<div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">' + info.location + "</span></div>" +
    "</div>" +
    "</div>" +
    "</div>"
  );
}

async function loadLaunches() {
  try {
    var response = await fetch(LAUNCHES_URL);
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }
    var data = await response.json();
    var launches = data.results;

    byId("launches-count").textContent = launches.length + " Launches";
    byId("launches-count-mobile").textContent = launches.length;

    showFeaturedLaunch(getLaunchInfo(launches[0]));

    var cards = "";
    for (var i = 1; i < launches.length; i++) {
      cards += launchCardHtml(getLaunchInfo(launches[i]));
    }
    byId("launches-grid").innerHTML = cards;
  } catch (error) {
    byId("launches-grid").innerHTML = '<p class="text-red-400 col-span-full">Could not load launches: ' + error.message + "</p>";
  }
}

function findPlanet(id) {
  for (var i = 0; i < allPlanets.length; i++) {
    if (allPlanets[i].englishName.toLowerCase() === id) {
      return allPlanets[i];
    }
  }
  return null;
}

function typeBadgeColor(type) {
  if (type === "Terrestrial") return "bg-orange-500/50 text-orange-200";
  if (type === "Gas Giant") return "bg-yellow-500/50 text-yellow-200";
  return "bg-blue-500/50 text-blue-200";
}

function showComparisonTable() {
  var rows = "";
  var cell = 'class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"';

  for (var i = 0; i < allPlanets.length; i++) {
    var p = allPlanets[i];
    var id = p.englishName.toLowerCase();
    var au = p.semimajorAxis / 149597870.7;
    var earthMass = (p.mass.massValue * Math.pow(10, p.mass.massExponent)) / 5.97237e24;
    var moons = p.moons ? p.moons.length : 0;
    var rowClass = id === "earth" ? "hover:bg-slate-800/30 transition-colors bg-blue-500/5" : "hover:bg-slate-800/30 transition-colors";

    rows +=
      '<tr class="' + rowClass + '">' +
      '<td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">' +
      '<div class="flex items-center space-x-2 md:space-x-3">' +
      '<div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ' + planetColors[id] + '"></div>' +
      '<span class="font-semibold text-sm md:text-base whitespace-nowrap">' + p.englishName + "</span>" +
      "</div></td>" +
      "<td " + cell + ">" + au.toFixed(2) + "</td>" +
      "<td " + cell + ">" + formatNumber(p.meanRadius * 2, 0) + "</td>" +
      "<td " + cell + ">" + earthMass.toFixed(3) + "</td>" +
      "<td " + cell + ">" + formatNumber(p.sideralOrbit, 0) + " days</td>" +
      "<td " + cell + ">" + moons + "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap"><span class="px-2 py-1 rounded text-xs ' + typeBadgeColor(p.type) + '">' + p.type + "</span></td>" +
      "</tr>";
  }

  byId("planet-comparison-tbody").innerHTML = rows;
}

function showPlanet(id) {
  var p = findPlanet(id);
  if (!p) {
    return;
  }

  var moons = p.moons ? p.moons.length : 0;
  var temp = Math.round(p.avgTemp - 273.15);
  var rotation = Math.abs(p.sideralRotation);

  var cards = document.querySelectorAll(".planet-card");
  for (var i = 0; i < cards.length; i++) {
    if (cards[i].dataset.planetId === id) {
      cards[i].style.borderColor = planetColors[id] + "80";
      byId("planet-detail-image").src = cards[i].querySelector("img").src;
      byId("planet-detail-image").alt = p.englishName;
    } else {
      cards[i].style.borderColor = "";
    }
  }

  byId("planet-detail-name").textContent = p.englishName;
  byId("planet-detail-description").textContent = p.description;
  byId("planet-distance").textContent = formatNumber(p.semimajorAxis / 1000000, 1) + "M km";
  byId("planet-radius").textContent = formatNumber(p.meanRadius, 0) + " km";
  byId("planet-mass").textContent = p.mass.massValue.toFixed(2) + " × 10^" + p.mass.massExponent + " kg";
  byId("planet-density").textContent = p.density + " g/cm³";
  byId("planet-orbital-period").textContent = formatNumber(p.sideralOrbit, 2) + " days";
  byId("planet-rotation").textContent = formatNumber(rotation, 2) + " hours";
  byId("planet-moons").textContent = moons;
  byId("planet-gravity").textContent = p.gravity.toFixed(1) + " m/s²";

  byId("planet-discoverer").textContent = p.discoveredBy || "Known since antiquity";
  byId("planet-discovery-date").textContent = p.discoveryDate || "Ancient";
  byId("planet-body-type").textContent = p.bodyType;
  byId("planet-volume").textContent = p.vol.volValue.toFixed(2) + " × 10^" + p.vol.volExponent + " km³";

  byId("planet-perihelion").textContent = formatNumber(p.perihelion / 1000000, 1) + "M km";
  byId("planet-aphelion").textContent = formatNumber(p.aphelion / 1000000, 1) + "M km";
  byId("planet-eccentricity").textContent = p.eccentricity;
  byId("planet-inclination").textContent = p.inclination + "°";
  byId("planet-axial-tilt").textContent = p.axialTilt + "°";
  byId("planet-temp").textContent = temp + "°C";
  byId("planet-escape").textContent = (p.escape / 1000).toFixed(1) + " km/s";

  var facts = [
    moons === 0 ? "Has no known moons" : "Has " + moons + " known moon" + (moons > 1 ? "s" : ""),
    "Takes " + formatNumber(p.sideralOrbit, 0) + " days to orbit the Sun",
    "Average temperature is " + temp + "°C",
    "One day lasts " + formatNumber(rotation, 1) + " hours",
  ];

  var factsHtml = "";
  for (var j = 0; j < facts.length; j++) {
    factsHtml +=
      '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">' +
      facts[j] +
      "</span></li>";
  }
  byId("planet-facts").innerHTML = factsHtml;
}

var planetCards = document.querySelectorAll(".planet-card");
for (var k = 0; k < planetCards.length; k++) {
  planetCards[k].addEventListener("click", function () {
    showPlanet(this.dataset.planetId);
  });
}

async function loadPlanets() {
  try {
    var response = await fetch(PLANETS_URL);
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }
    var data = await response.json();

    allPlanets = data.bodies;
    allPlanets.sort(function (a, b) {
      return a.semimajorAxis - b.semimajorAxis;
    });

    showComparisonTable();
    showPlanet("earth");
  } catch (error) {
    byId("planet-detail-description").textContent = "Could not load planets: " + error.message;
  }
}

showSection("today-in-space");
loadApod();
loadLaunches();
loadPlanets();