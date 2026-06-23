const VEHICLES_API = "http://localhost:3000/vehicles";
 
// Calculates and renders dashboard metric values based on vehicle list array data

async function loadDashboardMetrics() {

    try {

        const response = await fetch(VEHICLES_API);

        const vehicles = await response.json();
 
        // Initialize counter buckets

        let total = vehicles.length;

        let active = 0;

        let inService = 0;

        let retired = 0;
 
        // Iterate through objects to parse status strings

        vehicles.forEach(vehicle => {

            if (vehicle.status === "ACTIVE") active++;

            if (vehicle.status === "IN_SERVICE") inService++;

            if (vehicle.status === "RETIRED") retired++;

        });
 
        // Write metrics directly to DOM container elements

        document.getElementById("count-total-vehicles").textContent = total;

        document.getElementById("count-active-vehicles").textContent = active;

        document.getElementById("count-inservice-vehicles").textContent = inService;

        document.getElementById("count-retired-vehicles").textContent = retired;
 
    } catch (error) {

        console.error("Failed to collect fleet records from server:", error);

    }

}
 
// Automatically invoke metric data lookup when the script runs

loadDashboardMetrics();
 