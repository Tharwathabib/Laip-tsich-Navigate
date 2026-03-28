const hotspots = [
    { name: "Leipzig Hbf", lat: 51.3456, lon: 12.381, type: "district", detail: "Transit hub and first anchor point in the city.", note: "Best if you need the fastest start possible." },
    { name: "Clara-Zetkin-Park", lat: 51.3339, lon: 12.3547, type: "park", detail: "A green reset close to the center.", note: "Best for an easy afternoon walk." },
    { name: "Volkerschlachtdenkmal", lat: 51.3123, lon: 12.4134, type: "culture", detail: "A dramatic monument with wide city views.", note: "Best if you want scale and city history." },
    { name: "Markt", lat: 51.3397, lon: 12.3731, type: "district", detail: "Historic core with quick access to central services.", note: "Best for errands and orientation." },
    { name: "St. Thomas Church", lat: 51.3405, lon: 12.3713, type: "culture", detail: "One of Leipzig's defining landmarks.", note: "Best for a first classic city stop." },
    { name: "Augustusplatz", lat: 51.3393, lon: 12.3785, type: "district", detail: "Big-city square energy near culture and campus life.", note: "Best when you want a central meetup point." },
    { name: "Leipzig Zoo", lat: 51.3477, lon: 12.3798, type: "culture", detail: "A major city attraction just north of the center.", note: "Best for visitors or a long daylight outing." },
    { name: "Plagwitz District", lat: 51.3236, lon: 12.3387, type: "district", detail: "Creative canals, converted factories, and relaxed student energy.", note: "Best for a low-pressure first weekend." },
    { name: "Connewitz District", lat: 51.3074, lon: 12.3736, type: "district", detail: "Alternative scene, nightlife, and bold local character.", note: "Best for discovering Leipzig after dark." },
    { name: "Karl-Liebknecht-Strasse", lat: 51.3196, lon: 12.3819, type: "food", detail: "Cafes, bars, and easy social energy all along KarLi.", note: "Best when you want to meet the city quickly." },
    { name: "Specks Hof", lat: 51.3402, lon: 12.3749, type: "shop", detail: "Historic arcade shopping in the center.", note: "Best for compact errands indoors." },
    { name: "Promenaden Hauptbahnhof", lat: 51.3464, lon: 12.3814, type: "shop", detail: "Reliable station shopping for practical first-day needs.", note: "Best for fast essentials right after arrival." },
    { name: "Cafe Kandler", lat: 51.3402, lon: 12.3734, type: "food", detail: "Coffee and cake near the city center.", note: "Best for a classic Leipzig break." },
    { name: "Bayerischer Bahnhof", lat: 51.3324, lon: 12.379, type: "food", detail: "Historic restaurant stop south of the center.", note: "Best for a slower meal after admin errands." },
    { name: "Mendelssohn House", lat: 51.3391, lon: 12.3848, type: "culture", detail: "Music history in a compact museum setting.", note: "Best for an indoor cultural stop." },
    { name: "Palmengarten", lat: 51.3379, lon: 12.3512, type: "park", detail: "Open green space that feels slightly removed from the rush.", note: "Best when you need quiet." },
    { name: "Karli Market Hall", lat: 51.3191, lon: 12.3812, type: "shop", detail: "Local goods and a smaller-scale neighborhood feel.", note: "Best for browsing rather than rushing." },
    { name: "Sachsen Bridge", lat: 51.3354, lon: 12.3475, type: "park", detail: "Riverside meeting point on the edge of the park.", note: "Best at sunset or on warm evenings." }
];

const checklistKey = "laiptsich-checklist";
const signupKey = "laiptsich-signup-email";

const mapCanvas = document.getElementById("map-canvas");
const listEl = document.getElementById("hotspot-list");
const filterButtons = document.querySelectorAll(".map__filter");
const searchInput = document.getElementById("hotspot-search");
const spotlightName = document.getElementById("spotlight-name");
const spotlightType = document.getElementById("spotlight-type");
const spotlightDetail = document.getElementById("spotlight-detail");
const spotlightNote = document.getElementById("spotlight-note");
const spotlightButton = document.getElementById("spotlight-button");
const checklistBoxes = document.querySelectorAll('.checklist__list input[type="checkbox"]');
const progressText = document.getElementById("checklist-progress-text");
const progressBar = document.getElementById("checklist-progress-bar");
const signupForm = document.getElementById("signup-form");
const signupMessage = document.getElementById("signup-message");
const emailInput = document.getElementById("email");

let activeFilter = "all";
let activeQuery = "";
let selectedSpot = hotspots[7];

const normalize = (value) => value.toLowerCase().trim();

const getVisibleHotspots = () => hotspots.filter((spot) => {
    const matchesFilter = activeFilter === "all" || spot.type === activeFilter;
    const haystack = `${spot.name} ${spot.type} ${spot.detail}`.toLowerCase();
    const matchesQuery = !activeQuery || haystack.includes(activeQuery);
    return matchesFilter && matchesQuery;
});

const renderSpotlight = (spot) => {
    if (!spot) {
        return;
    }

    selectedSpot = spot;
    spotlightType.textContent = `${spot.type} pick`;
    spotlightName.textContent = spot.name;
    spotlightDetail.textContent = spot.detail;
    spotlightNote.textContent = spot.note;
};

const updateChecklistProgress = () => {
    const completed = [...checklistBoxes].filter((box) => box.checked).length;
    const total = checklistBoxes.length;
    const percent = total ? Math.round((completed / total) * 100) : 0;

    progressText.textContent = `${completed} of ${total} done`;
    progressBar.style.width = `${percent}%`;
};

const saveChecklistState = () => {
    const state = [...checklistBoxes].reduce((accumulator, box) => {
        accumulator[box.dataset.task] = box.checked;
        return accumulator;
    }, {});

    localStorage.setItem(checklistKey, JSON.stringify(state));
};

const loadChecklistState = () => {
    try {
        const stored = JSON.parse(localStorage.getItem(checklistKey) || "{}");
        checklistBoxes.forEach((box) => {
            box.checked = Boolean(stored[box.dataset.task]);
        });
    } catch {
        checklistBoxes.forEach((box) => {
            box.checked = false;
        });
    }

    updateChecklistProgress();
};

checklistBoxes.forEach((box) => {
    box.addEventListener("change", () => {
        saveChecklistState();
        updateChecklistProgress();
    });
});

loadChecklistState();

if (signupForm) {
    const storedEmail = localStorage.getItem(signupKey);
    if (storedEmail && emailInput) {
        emailInput.value = storedEmail;
    }

    signupForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!emailInput || !emailInput.value.trim()) {
            signupMessage.textContent = "Add an email address first.";
            return;
        }

        localStorage.setItem(signupKey, emailInput.value.trim());
        signupMessage.textContent = "Saved locally. This prototype is ready for a real backend later.";
        emailInput.value = localStorage.getItem(signupKey) || "";
    });
}

if (mapCanvas && window.L && listEl) {
    const leipzigBounds = L.latLngBounds(
        [51.2381704, 12.2366519],
        [51.4481145, 12.5425373]
    );

    const map = L.map("map-canvas", {
        maxBounds: leipzigBounds,
        maxBoundsViscosity: 1,
        zoomControl: false
    });

    map.fitBounds(leipzigBounds);
    map.setMinZoom(map.getZoom());
    L.control.zoom({ position: "topright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    const iconBase = "https://unpkg.com/leaflet@1.9.4/dist/images/";
    const buildIcon = (className = "") => L.icon({
        iconUrl: `${iconBase}marker-icon.png`,
        shadowUrl: `${iconBase}marker-shadow.png`,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
        className
    });

    const iconSet = {
        food: buildIcon(),
        shop: L.icon({
            iconUrl: `${iconBase}marker-icon-2x.png`,
            shadowUrl: `${iconBase}marker-shadow.png`,
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        }),
        park: buildIcon("marker--park"),
        culture: buildIcon("marker--culture"),
        district: buildIcon("marker--district"),
        default: buildIcon()
    };

    const markers = hotspots.map((spot) => {
        const marker = L.marker([spot.lat, spot.lon], {
            icon: iconSet[spot.type] || iconSet.default
        })
            .bindPopup(`<strong>${spot.name}</strong><br>${spot.detail}`);

        marker.on("click", () => {
            renderSpotlight(spot);
            renderList();
        });

        marker.addTo(map);
        return { ...spot, marker };
    });

    const focusSpot = (spot) => {
        const markerEntry = markers.find((entry) => entry.name === spot.name);
        if (!markerEntry) {
            return;
        }

        renderSpotlight(markerEntry);
        map.setView([markerEntry.lat, markerEntry.lon], 15, { animate: true });
        markerEntry.marker.openPopup();
        renderList();
    };

    const applyFilter = () => {
        const visibleNames = new Set(getVisibleHotspots().map((spot) => spot.name));

        markers.forEach((spot) => {
            if (visibleNames.has(spot.name)) {
                spot.marker.addTo(map);
            } else if (map.hasLayer(spot.marker)) {
                map.removeLayer(spot.marker);
            }
        });

        renderList();
    };

    function renderList() {
        const visible = getVisibleHotspots();
        listEl.innerHTML = "";

        if (!visible.length) {
            const emptyItem = document.createElement("li");
            emptyItem.className = "map__list-item";
            emptyItem.innerHTML = `
                <span class="map__list-title">No matching places</span>
                <span class="map__list-meta">Try another filter or a shorter search.</span>
            `;
            listEl.appendChild(emptyItem);
            return;
        }

        visible.forEach((spot) => {
            const item = document.createElement("li");
            item.className = "map__list-item";
            item.dataset.type = spot.type;
            item.tabIndex = 0;
            if (selectedSpot && selectedSpot.name === spot.name) {
                item.classList.add("is-selected");
            }

            item.innerHTML = `
                <span class="map__list-title">${spot.name}</span>
                <span class="map__list-meta">${spot.type} · ${spot.detail}</span>
            `;

            const activate = () => focusSpot(spot);
            item.addEventListener("click", activate);
            item.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    activate();
                }
            });

            listEl.appendChild(item);
        });
    }

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter;
            filterButtons.forEach((entry) => entry.classList.remove("is-active"));
            button.classList.add("is-active");
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", (event) => {
            activeQuery = normalize(event.target.value);
            applyFilter();
        });
    }

    spotlightButton?.addEventListener("click", () => {
        if (selectedSpot) {
            focusSpot(selectedSpot);
            document.getElementById("map")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });

    renderSpotlight(selectedSpot);
    applyFilter();
}
