const API_URL = "http://localhost:3000/vehicles";
 
const vehicleForm = document.getElementById("vehicle-form");

const vehicleNumberInput = document.getElementById("vehicle-number");

const modelInput = document.getElementById("vehicle-model");

const capacityInput = document.getElementById("vehicle-capacity");

const statusInput = document.getElementById("vehicle-status");

const formTitle = document.getElementById("form-title");

const cancelBtn = document.getElementById("cancel-btn");

const formMessage = document.getElementById("form-message");
 
const urlParams = new URLSearchParams(window.location.search);

const editingId = urlParams.get("id");
 
// Loads an existing vehicle into the form when arriving from the catalog Edit button

async function loadVehicleForEdit() {

    const response = await fetch(`${API_URL}/${editingId}`);

    const vehicle = await response.json();

    vehicleNumberInput.value = vehicle.vehicleNumber;

    modelInput.value = vehicle.model;

    capacityInput.value = vehicle.capacity;

    statusInput.value = vehicle.status;

    formTitle.textContent = "Update Vehicle Details";

}
 
if (editingId) {

    loadVehicleForEdit();

}
 
// Checks the JSON Server data for an existing vehicle with the same number

async function isDuplicateVehicleNumber(number) {

    const response = await fetch(API_URL);

    const vehicles = await response.json();

    return vehicles.some(v =>

        v.vehicleNumber.toLowerCase() === number.toLowerCase() && v.id != editingId

    );

}
 
// Validates the form, then saves the vehicle as a new record or an update

vehicleForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    formMessage.textContent = "";
 
    const capacityValue = parseInt(capacityInput.value);

    if (capacityValue <= 0) {

        formMessage.textContent = "Capacity must be greater than zero.";

        formMessage.classList.add("error");

        return;

    }
 
    const duplicateFound = await isDuplicateVehicleNumber(vehicleNumberInput.value);

    if (duplicateFound) {

        formMessage.textContent = "This vehicle number is already registered.";

        formMessage.classList.add("error");

        return;

    }
 
    const vehicleData = {

        vehicleNumber: vehicleNumberInput.value,

        model: modelInput.value,

        capacity: capacityValue,

        status: statusInput.value

    };
 
    if (editingId) {

        await fetch(`${API_URL}/${editingId}`, {

            method: "PUT",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify(vehicleData)

        });

    } else {

        await fetch(API_URL, {

            method: "POST",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify(vehicleData)

        });

    }
 
    // Return to the catalog page so the table and summary cards refresh

    window.location.href = "fleet-catalog.html";

});
 
// Cancels editing and returns to the catalog, or clears the form when adding new

cancelBtn.addEventListener("click", () => {

    if (editingId) {

        window.location.href = "fleet-catalog.html";

    } else {

        vehicleForm.reset();

        formMessage.textContent = "";

        formMessage.classList.remove("error");

    }

});
 