const sehirInput = document.getElementById("sehirInput");
const araBtn = document.getElementById("araBtn");
const mesaj = document.getElementById("mesaj");
const sonuc = document.getElementById("sonuc");

function havaBilgisi(kod, sicaklik) {
  if (kod >= 95) {
    return { emoji: "⛈️", durum: "Fırtına", tema: "yagmur",
      ozel: "Dışarısı savaş alanı gibi, bugün evde kal bence 🛋️" };
  }
  if ((kod >= 71 && kod <= 77) || kod === 85 || kod === 86) {
    return { emoji: "❄️", durum: "Karlı", tema: "karli",
      ozel: "Kar yağıyor aşkım! Kalın mont, bere, atkı, hepsini tak 🧣" };
  }
  if ((kod >= 51 && kod <= 67) || (kod >= 80 && kod <= 82)) {
    return { emoji: "🌧️", durum: "Yağmurlu", tema: "yagmur",
      ozel: "Şemsiyeni unutma divam, saçların bozulmasın 🌂" };
  }
  if (kod === 45 || kod === 48) {
    return { emoji: "🌫️", durum: "Sisli", tema: "soguk",
      ozel: "Hava sisli, mood mistik 🔮 Dikkatli çık!" };
  }
  if (sicaklik <= 5) {
    return { emoji: "🥶", durum: "Dondurucu soğuk", tema: "soguk",
      ozel: "Bugün mont giyin aşkım, divam gibi üşüme 🧥" };
  }
  if (sicaklik <= 14) {
    return { emoji: "🧥", durum: "Serin", tema: "soguk",
      ozel: "Hava biraz serin, hırkanı al çık bence 🧶" };
  }
  if (sicaklik >= 30) {
    return { emoji: "🥵", durum: "Çok sıcak", tema: "sicak",
      ozel: "Hava yanıyor! Su iç, güneş kremi sür, hafif giy 🧴" };
  }
  if (kod === 0 || kod === 1) {
    return { emoji: "☀️", durum: "Güneşli", tema: "gunesli",
      ozel: "Bugün hava çok güzel, gözlüğünü tak çık, sen de parla ✨😎" };
  }
  return { emoji: "⛅", durum: "Parçalı bulutlu", tema: "gunesli",
    ozel: "Hava idare eder, rahat rahat çık, günün tadını çıkar 💖" };
}

function bildirimGonder(metin) {
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Hava Durumu 💖", { body: metin });
    }
  } catch (hata) {
    console.log("Bildirim gönderilemedi");
  }
}

async function havaGetir() {
  const sehir = sehirInput.value.trim();
  if (sehir === "") {
    mesaj.textContent = "Önce şehir adını yaz 🥺";
    return;
  }

  mesaj.textContent = "Bakıyorum... ⏳";
  sonuc.classList.add("gizli");

  try {
    const konumUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(sehir) + "&count=1&language=tr";
    const konumCevap = await fetch(konumUrl);
    const konumVeri = await konumCevap.json();

    if (!konumVeri.results || konumVeri.results.length === 0) {
      mesaj.textContent = "Bu şehri bulamadım 😭 Yazımı kontrol eder misin?";
      return;
    }

    const yer = konumVeri.results[0];

    const havaUrl =
      "https://api.open-meteo.com/v1/forecast?latitude=" + yer.latitude +
      "&longitude=" + yer.longitude +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&timezone=auto";
    const havaCevap = await fetch(havaUrl);
    const havaVeri = await havaCevap.json();
    const simdi = havaVeri.current;

    const sicaklik = Math.round(simdi.temperature_2m);
    const bilgi = havaBilgisi(simdi.weather_code, sicaklik);

    document.getElementById("emoji").textContent = bilgi.emoji;
    document.getElementById("sehirAdi").textContent = yer.name;
    document.getElementById("sicaklik").textContent = sicaklik + "°C";
    document.getElementById("durum").textContent = bilgi.durum;
    document.getElementById("nem").textContent = "💧 Nem: %" + simdi.relative_humidity_2m;
    document.getElementById("ruzgar").textContent = "💨 Rüzgar: " + simdi.wind_speed_10m + " km/s";
    document.getElementById("ozelMesaj").textContent = bilgi.ozel;

    document.body.className = bilgi.tema;
    sonuc.classList.remove("gizli");
    sonuc.style.display = "block";
    mesaj.textContent = "";

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then(function () {
        bildirimGonder(bilgi.ozel);
      });
    } else {
      bildirimGonder(bilgi.ozel);
    }
  } catch (hata) {
    mesaj.textContent = "Bir şeyler ters gitti 😵 İnternetini kontrol et.";
  }
}

araBtn.addEventListener("click", havaGetir);
sehirInput.addEventListener("keydown", function (olay) {
  if (olay.key === "Enter") {
    havaGetir();
  }
});
