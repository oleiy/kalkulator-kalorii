/* --- JAVASCRIPT --- */

// Zmienne globalne - używamy let, bo będą modyfikowane
let targets_kcal = 0;
let targets_p = 0;
let targets_f = 0;
let targets_c = 0;

let current_kcal = 0;
let current_p = 0;
let current_f = 0;
let current_c = 0;

let czyObliczono = false;

// Funkcja do aktualizowania pasków i liczb na stronie
function odswiezWidok() {
    // Kalorie
    document.getElementById("current-kcal").innerText = current_kcal.toFixed(1);
    const procentKcal = (current_kcal / targets_kcal) * 100;
    document.getElementById("bar-kcal").value = procentKcal;

    // Białko
    document.getElementById("current-p").innerText = current_p.toFixed(1);
    const procentP = (current_p / targets_p) * 100;
    document.getElementById("bar-p").value = procentP;

    // Tłuszcz
    document.getElementById("current-f").innerText = current_f.toFixed(1);
    const procentF = (current_f / targets_f) * 100;
    document.getElementById("bar-f").value = procentF;

    // Węglowodany
    document.getElementById("current-c").innerText = current_c.toFixed(1);
    const procentC = (current_c / targets_c) * 100;
    document.getElementById("bar-c").value = procentC;
}

// Obsługa kalkulatora
const formKalkulator = document.getElementById("calculator-form");
formKalkulator.addEventListener("submit", function (e) {
    e.preventDefault();

    // Pobieranie danych z inputów formularza
    const waga = parseFloat(document.getElementById("weight").value);
    const wzrost = parseFloat(document.getElementById("height").value);
    const wiek = parseInt(document.getElementById("age").value);
    const aktywnosc = parseFloat(document.getElementById("activity").value);
    const cel = parseFloat(document.getElementById("goal").value);
    const plec = document.getElementById("gender").value;

    // Walidacja danych użytkownika
    if (waga < 30 || wzrost < 100 || wiek < 1) {
        alert("Wprowadź realistyczne dane! (Waga min. 30kg, Wzrost min. 100cm, wiek min. 1)");
        return; 
    }

    // Obliczanie BMR wzorem Mifflina-St Jeora
    let bmr = 0;
    if (plec === "male") {
        bmr = 10 * waga + 6.25 * wzrost - 5 * wiek + 5;
    } else {
        bmr = 10 * waga + 6.25 * wzrost - 5 * wiek - 161;
    }

    // Wyliczanie celów (makroskładniki)
    targets_kcal = bmr * aktywnosc + cel;
    targets_p = waga * 2;
    targets_f = (targets_kcal * 0.25) / 9;
    targets_c = (targets_kcal - (targets_p * 4) - (targets_f * 9)) / 4;

    // Wpisywanie wyników do pól na stronie
    document.getElementById("res-calories").innerText = Math.round(targets_kcal);
    document.getElementById("target-kcal").innerText = Math.round(targets_kcal);
    document.getElementById("res-protein").innerText = Math.round(targets_p);
    document.getElementById("target-p").innerText = Math.round(targets_p);
    document.getElementById("res-fat").innerText = Math.round(targets_f);
    document.getElementById("target-f").innerText = Math.round(targets_f);
    document.getElementById("res-carbs").innerText = Math.round(targets_c);
    document.getElementById("target-c").innerText = Math.round(targets_c);

    // Pokazanie panelu z wynikiem
    document.getElementById("results-panel").style.display = "flex";
    czyObliczono = true;
    odswiezWidok();
});

// Dodawanie jedzenia do listy
const formJedzenie = document.getElementById("food-form");
formJedzenie.addEventListener("submit", function (e) {
    e.preventDefault();

    // Sprawdzenie czy użytkownik najpierw użył kalkulatora
    if (czyObliczono === false) {
        alert("Najpierw musisz obliczyć zapotrzebowanie\!");
        return;
    }

    // Pobranie nazwy produktu
    let nazwa = document.getElementById("food-name").value;
    if (nazwa === "") {
        nazwa = "Produkt";
    }
    
    // Pobranie wartości numerycznych
    const ileGram = parseFloat(document.getElementById("food-weight").value);
    const kcal100 = parseFloat(document.getElementById("food-kcal").value);
    const b100 = parseFloat(document.getElementById("food-p").value);
    const t100 = parseFloat(document.getElementById("food-f").value);
    const w100 = parseFloat(document.getElementById("food-c").value);

    // WALIDACJA: Sprawdzamy czy nie ma liczb ujemnych i czy pola nie są puste (NaN)
    if (isNaN(ileGram) || ileGram <= 0) {
        alert("Waga produktu musi być większa od 0\!");
        return;
    }

    if (kcal100 < 0 || b100 < 0 || t100 < 0 || w100 < 0) {
        alert("Wartości odżywcze nie mogą być ujemne\!");
        return;
    }

    if (isNaN(kcal100) || isNaN(b100) || isNaN(t100) || isNaN(w100)) {
        alert("Wypełnij wszystkie pola liczbowe (Kcal, B, T, W)\!");
        return;
    }

    // Obliczanie wartości dla wpisanej gramatury produktu
    const przelicznik = ileGram / 100;
    const kcal = kcal100 * przelicznik;
    const b = b100 * przelicznik;
    const t = t100 * przelicznik;
    const w = w100 * przelicznik;

    // Dodawanie do bieżącej sumy dziennej
    current_kcal = current_kcal + kcal;
    current_p = current_p + b;
    current_f = current_f + t;
    current_c = current_c + w;

    // Pobranie kontenera listy i usunięcie komunikatu o pustej liście
    const kontener = document.getElementById("food-list-container");
    const msg = document.getElementById("empty-list-msg");
    if (msg) {
        msg.remove();
    }

    // Tworzenie HTML dla nowego elementu listy (metoda przez łączenie stringów)
    const nowyElement = '<div class="food-item">' +
        '<span class="food-item-name">' + nazwa + ' (' + ileGram + 'g)</span>' +
        '<span class="food-item-macro">' +
        Math.round(kcal) + ' kcal | B: ' + b.toFixed(1) + 'g T: ' + t.toFixed(1) + 'g W: ' + w.toFixed(1) + 'g' +
        '</span>' +
        '</div>';

    // Dodanie na początek listy
    kontener.innerHTML = nowyElement + kontener.innerHTML;

    // Odświeżenie pasków i czyszczenie formularza
    odswiezWidok();
    formJedzenie.reset(); 
});