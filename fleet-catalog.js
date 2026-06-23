const API_URL = "http://localhost:3000/vehicles";
 
const vehicleList = document.getElementById("vehicle-list");

const searchInput = document.getElementById("search-input");

const statusFilter = document.getElementById("status-filter");

const sortSelect = document.getElementById("sort-select");
 
const totalCount = document.getElementById("total-count");

const activeCount = document.getElementById("active-count");

const inserviceCount = document.getElementById("inservice-count");

const retiredCount = document.getElementById("retired-count");
 
const modal = document.getElementById("quick-update-modal");

const modalCapacity = document.getElementById("modal-capacity");

const modalStatus = document.getElementById("modal-status");

const modalSaveBtn = document.getElementById("modal-save-btn");

const modalCancelBtn = document.getElementById("modal-cancel-btn");
 
let vehicles = [];

let quickUpdateId = null;
 
// Fetches all vehicles from JSON Server and refreshes the table and summary cards

async function fetchVehicles() {

    const response = await fetch(API_URL);

    vehicles = await response.json();

    renderVehicles();

    updateSummary();

}
 
// Recalculates the dashboard summary card counts from the current vehicle list

function updateSummary() {

    totalCount.textContent = vehicles.length;

    activeCount.textContent = vehicles.filter(v => v.status === "ACTIVE").length;

    inserviceCount.textContent = vehicles.filter(v => v.status === "IN_SERVICE").length;

    retiredCount.textContent = vehicles.filter(v => v.status === "RETIRED").length;

}
 
// Returns vehicles matching the current search text and status filter

function getFilteredVehicles() {

    const searchText = searchInput.value.toLowerCase();

    const statusValue = statusFilter.value;
 
    return vehicles.filter(v => {

        const matchesSearch =

            v.vehicleNumber.toLowerCase().includes(searchText) ||

            v.model.toLowerCase().includes(searchText);

        const matchesStatus = statusValue === "ALL" || v.status === statusValue;

        return matchesSearch && matchesStatus;

    });

}
 
// Sorts a vehicle list copy based on the selected sort option

function sortVehicles(list) {

    const sortValue = sortSelect.value;
 
    if (sortValue === "number-asc") {

        list.sort((a, b) => a.vehicleNumber.localeCompare(b.vehicleNumber));

    } else if (sortValue === "capacity-asc") {

        list.sort((a, b) => a.capacity - b.capacity);

    } else if (sortValue === "capacity-desc") {

        list.sort((a, b) => b.capacity - a.capacity);

    }

    return list;

}
 
// Builds the table rows from the filtered and sorted vehicle data

function renderVehicles() {

    const filteredList = sortVehicles(getFilteredVehicles());

    vehicleList.innerHTML = "";
 
    if (filteredList.length === 0) {

        vehicleList.innerHTML = `<tr><td colspan="5" class="empty-state">No vehicles found.</td></tr>`;

        return;

    }
 
    filteredList.forEach(vehicle => {

        const statusClass = "badge-" + vehicle.status.toLowerCase().replace("_", "-");

        const row = document.createElement("tr");

        row.innerHTML = `
<td>${vehicle.vehicleNumber}</td>
<td>${vehicle.model}</td>
<td>${vehicle.capacity}</td>
<td><span class="badge ${statusClass}">${vehicle.status}</span></td>
<td>
<button class="btn btn-edit" onclick="goToEdit('${vehicle.id}')">Edit</button>
<button class="btn btn-quick" onclick="openQuickUpdate('${vehicle.id}')">Quick Update</button>
<button class="btn btn-delete" onclick="deleteVehicle('${vehicle.id}')">Delete</button>
</td>

        `;

        vehicleList.appendChild(row);

    });

}
 
// Sends the user to the registration page in edit mode for the chosen vehicle

function goToEdit(id) {

    window.location.href = `index.html?id=${id}`;

}
 
// Deletes a vehicle after confirmation and refreshes the catalog

async function deleteVehicle(id) {

    const confirmDelete = confirm("Are you sure you want to delete this vehicle?");

    if (!confirmDelete) return;
 
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });

    fetchVehicles();

}
 
// Opens the quick update modal pre-filled with the vehicle's current capacity and status

function openQuickUpdate(id) {

    const vehicle = vehicles.find(v => v.id == id);

    quickUpdateId = id;

    modalCapacity.value = vehicle.capacity;

    modalStatus.value = vehicle.status;

    modal.style.display = "flex";

}
 
// Saves only the capacity and status changes from the quick update modal

modalSaveBtn.addEventListener("click", async () => {

    const newCapacity = parseInt(modalCapacity.value);

    if (newCapacity <= 0) {

        alert("Capacity must be greater than zero.");

        return;

    }
 
    const vehicle = vehicles.find(v => v.id == quickUpdateId);

    const updatedVehicle = {

        vehicleNumber: vehicle.vehicleNumber,

        model: vehicle.model,

        capacity: newCapacity,

        status: modalStatus.value

    };
 
    await fetch(`${API_URL}/${quickUpdateId}`, {

        method: "PUT",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify(updatedVehicle)

    });
 
    modal.style.display = "none";

    fetchVehicles();

});
 
modalCancelBtn.addEventListener("click", () => {

    modal.style.display = "none";

});
 
searchInput.addEventListener("input", renderVehicles);

statusFilter.addEventListener("change", renderVehicles);

sortSelect.addEventListener("change", renderVehicles);
 
// Initial data load when the page opens

fetchVehicles();
 