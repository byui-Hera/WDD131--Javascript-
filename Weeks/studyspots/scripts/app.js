const KEY = "studyspots_v1";
const DEFAULTS = [
    { id: 1, name: "Library Quiet Zone", zone: "Campus", noise: "Low", outlets: 8, crowd: 2, favorite: true, hours: "Mon-Fri 7am-11pm", address: "McKay Library 2nd Fl", description: "Quiet reading area near the west entrance with shared outlets and morning light.", checkins: ["Open desks by west windows"] },
    { id: 2, name: "Student Union Cafe", zone: "Campus", noise: "Moderate", outlets: 12, crowd: 3, favorite: false, hours: "Mon-Fri 7:30am-9pm", address: "Manwaring Center", description: "Booth seating with coffee-shop hum and wall outlets along perimeter tables.", checkins: ["Booths filling up."] },
    { id: 3, name: "Riverside Reading Room", zone: "Riverside", noise: "Low", outlets: 4, crowd: 1, favorite: true, hours: "Daily 8am-8pm", address: "410 Riverfront Walk", description: "Peaceful reading room overlooking the river trail with wide tables.", checkins: ["Quiet and Spacious."] }
];


let spots = JSON.parse(localStorage.getItem(KEY)) || structuredClone(DEFAULTS);
let favOnly = false;

const save = () => localStorage.setItem(KEY, JSON.stringify(spots));
const crowdLabel = (c) => (c === 1 ? "Quiet Now" : c === 2 ? "Comfortable Crowd" : "Busy Spot");


function initHome() {
    const grid = document.getElementById("spots-grid");
    if (!grid) return;

    const zone = document.getElementById("filter-zone");
    const noise = document.getElementById("filter-noise");
    const outlets = document.getElementById("filter-outlets");
    const favBtn = document.getElementById("toggle-favs-btn");
    const resetBtn = document.getElementById("reset-filters-btn");
    const form = document.getElementById("add-spot-form");



    const getFiltered = () => spots.filter((s) =>
        (zone.value === "all" || s.zone === zone.value) &&
            (noise.value === "all" || s.noise === noise.value) &&
            (!outlets.checked || s.outlets >= 4) &&
            (!favOnly || s.favorite)
    );



    const render = () => {
        const list = getFiltered();
        const favs = spots.reduce((sum, s) => sum + (s.favorite ? 1 : 0), 0);
        const avg = list.length ? (list.reduce((sum, s) => sum + s.crowd, 0) / list.length).toFixed(1) : "-";

        document.getElementById("stats-count").textContent = `${list.length} Spots Found`;
        document.getElementById("stats-favs").textContent = `${favs} Favs`;
        document.getElementById("stats-crowd").textContent = `Average Crowd: ${avg}`;


        if (!list.length) {
            grid.innerHTML = `<div class="empty-state"><h3>No Spots Found</h3><p>Try adjusting or resetting filters.</p></div>`;
            return;
        }


        grid.innerHTML = list.map((s) => `
            <article class="spot-card">
                <div>
                    <div class="card-header">
                        <div><span class="zone-badge">${s.zone}</span><h3>${s.name}</h3></div>
                        <button type="button" class="fav-btn ${s.favorite ? "is-fav" : ""}" data-id="${s.id}">${s.favorite ? "★" : "☆"}</button>
                    </div>
                    <div class="tags">
                        <span class="tag">${s.noise} noise</span>
                        <span class="tag">${s.outlets} outlets</span>
                        <span class="tag">${crowdLabel(s.crowd)}</span>
                    </div>
                </div>
                <p class="latest-note">${s.checkins[0] || "No check-ins yet"}</p>
                <a href="detail.html?id=${s.id}" class="btn btn-primary">View Details</a>
            </article>
            `).join("");
    };


    [zone, noise, outlets].forEach((el) => el.addEventListener("change", render));
    favBtn.addEventListener("click", () => { favOnly = !favOnly; favBtn.classList.toggle("active", favOnly); render(); });
    resetBtn.addEventListener("click", () => {
        zone.value = noise.value = "all";
        outlets.checked = false;
        favOnly = false;
        favBtn.classList.remove("active");
        render();
    });


    grid.addEventListener("click", (e) => {
        const btn = e.target.closest(".fav-btn");
        const spot = btn && spots.find((s) => s.id === Number(btn.dataset.id));
        if (spot) {
            spot.favorite = !spot.favorite; save(); render();
        }
    });


    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("spot-name").value.trim();
        const note = document.getElementById("spot-note").value.trim();
        const fb = document.getElementById("form-feedback");


        if (!name || !note) return (fb.textContent = "Enter spot name and note.", fb.classList.remove("success"));

        const z = document.getElementById("spot-zone").value.trim();
        const n = document.getElementById("spot-noise").value.trim();


        spots.unshift({
            id: Date.now(), name, zone: z, noise: n, outlets: +document.getElementById("spot-outlets").value || 0, crowd: 1, favorite: false, hours: "Mon-Fri 8am-9pm", address: `${z} Area`, description: `${n} noise spot in ${z}`, checkins: [note]
        });

        save();
        form.reset();
        fb.textContent = "Spot added.";
        fb.classList.add("success");
        render();
    });
}



function initDetail() {
    const box = document.getElementById("detail-container");
    if (!box) return;
    const id = Number(new URLSearchParams(location.search).get("id"));
    const spot = spots.find((s) => s.id === id) || spots[0];
    if (!spot) return;

    const render = () => {
            document.title = `StudySpots | ${spot.name}`;
            const map = `https://maps.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spot.name} ${spot.address}`)}`;
            box.innerHTML = `
                <div class="detail-banner"><span class="zone-badge" style="color:#F59E0B;">${spot.zone} Zone</span><h1>${spot.name}</h1><p>${spot.address}</p></div>
                <div class="detail-grid">
                    <section class="panel">
                        <h2>About</h2>
                        <p>${spot.description}</p>
                        <h2>Check-ins</h2>
                        <ul class="checkin-list">${spot.checkins.map((c) => `<li>${c}</li>`).join("")}</ul></section>
                        <aside class="panel"><h2>Details</h2><ul class="meta-list"><li><strong>Hours:</strong> ${spot.hours}</li><li><strong>Noise:</strong> ${spot.noise}</li><li><strong>Outlets:</strong> ${spot.outlets}</li><li><strong>Crowd:</strong> ${crowdLabel(spot.crowd)}</li>
                        </ul>
                        <div class="detail-actions"><button type="button" id="detail-fav" class="btn ${spot.favorite ? "btn-secondary" : "btn-primary"}">${spot.favorite ? "★ Saved" : "☆ Save"}</button><a href="${map}" target="_blank" rel="noopener" class="btn btn-secondary">Directions</a></div><form id="checkin-form" novalidate>
                        <div class="form-group"><label for="checkin-crowd">Crowd</label><select id="checkin-crowd">${[1, 2, 3].map((v) => `<option value="${v}" ${spot.crowd === v ? "selected" : ""}>${crowdLabel(v)}</option>`).join("")}</select></div><div class="form-group"><label for="checkin-note">Check-in</label><input type="text" id="checkin-note" placeholder="e.g., Quiet tables open" required></div><p id="checkin-feedback" class="form-feedback"></p><button type="submit" class="btn btn-primary">Add Check-in</button></form>
                    </aside>
                </div>`;

            document.getElementById("detail-fav").onclick = () => { spot.favorite = !spot.favorite; save(); render(); };
            document.getElementById("checkin-form").onsubmit = (e) => {
                e.preventDefault();
                const note = document.getElementById("checkin-note").value.trim();
                const fb = document.getElementById("checkin-feedback");
                if (!note) return (fb.textContent = "Enter a note");
                spot.crowd = +document.getElementById("checkin-crowd").value;
                spot.checkins.unshift(note); save(); render();
            };
    };
    render();
}

initHome();
initDetail();