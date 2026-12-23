
// ========================================
// 1. DATA STORAGE
// ========================================

function loadData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

let services = loadData("salonServices", [
    {id:1, name:"Hair Cut", category:"Hair", price:200, duration:30},
    {id:2, name:"Hair Spa", category:"Hair", price:800, duration:60},
    {id:3, name:"Facial", category:"Skin", price:1000, duration:60},
    {id:4, name:"Shaving", category:"Grooming", price:100, duration:20},
    {id:5, name:"Hair Coloring", category:"Beauty", price:1500, duration:90}
]);

let appointments = loadData("salonAppointments", []);
let customers = loadData("salonCustomers", []);
let staff = loadData("salonStaff", []);
let bills = loadData("salonBills", []);

let inventory = loadData("salonInventory", [
    {id:1, name:"Hair Shampoo", category:"Shampoo", price:250, stock:20, minimum:5},
    {id:2, name:"Hair Oil", category:"Hair Oil", price:180, stock:15, minimum:5},
    {id:3, name:"Hair Cream", category:"Hair Cream", price:150, stock:12, minimum:3},
    {id:4, name:"Face Cream", category:"Face Cream", price:350, stock:10, minimum:3}
]);

function saveData() {
    localStorage.setItem("salonServices", JSON.stringify(services));
    localStorage.setItem("salonAppointments", JSON.stringify(appointments));
    localStorage.setItem("salonCustomers", JSON.stringify(customers));
    localStorage.setItem("salonStaff", JSON.stringify(staff));
    localStorage.setItem("salonBills", JSON.stringify(bills));
    localStorage.setItem("salonInventory", JSON.stringify(inventory));
}

function money(value) {
    return "₹" + Number(value).toFixed(2);
}

function nextId(data) {
    return Math.max(0, ...data.map(item => Number(item.id) || 0)) + 1;
}

function today() {
    const d = new Date();
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

function now() {
    return new Date().toLocaleString();
}


// ========================================
// 2. PAGE NAVIGATION
// ========================================

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    refreshAll();
}


// ========================================
// 3. SERVICE MANAGEMENT
// ========================================

document.getElementById("serviceForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("serviceName").value.trim();
    const category = document.getElementById("serviceCategory").value;
    const price = Number(document.getElementById("servicePrice").value);
    const duration = Number(document.getElementById("serviceDuration").value);

    if (!name || !category || price <= 0 ||
        !Number.isFinite(price) || !Number.isInteger(duration) || duration <= 0) {
        alert("Enter valid service details");
        return;
    }

    services.push({
        id:nextId(services),
        name,
        category,
        price,
        duration
    });

    saveData();
    this.reset();
    refreshAll();

    alert("Service added successfully!");
});

function renderServices() {
    let res = "";

    services.forEach(s => {
        res += `
        <tr>
            <td>${s.id}</td>
            <td>${s.name}</td>
            <td>${s.category}</td>
            <td>${money(s.price)}</td>
            <td>${s.duration} minutes</td>
            <td>
                <button class="action-btn delete-btn"
                onclick="deleteService(${s.id})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("serviceTable").innerHTML =
        res || `<tr><td colspan="6">No services found</td></tr>`;
}

function deleteService(id) {
    const used = appointments.some(a => a.serviceId === id) ||
                 bills.some(b => b.serviceId === id);

    if (used) {
        alert("This service has transaction history. Cannot delete.");
        return;
    }

    if (confirm("Delete this service?")) {
        services = services.filter(s => s.id !== id);
        saveData();
        refreshAll();
    }
}


// ========================================
// 4. DROPDOWN MANAGEMENT
// ========================================

function renderDropdowns() {
    let serviceOptions = `<option value="">Select Service</option>`;

    services.forEach(s => {
        serviceOptions += `
            <option value="${s.id}">
                ${s.name} - ${money(s.price)}
            </option>`;
    });

    document.getElementById("appointmentService").innerHTML = serviceOptions;
    document.getElementById("billService").innerHTML = serviceOptions;

    let staffOptions = `<option value="">Select Staff (Optional)</option>`;

    staff.forEach(s => {
        staffOptions += `<option value="${s.id}">${s.name} - ${s.role}</option>`;
    });

    document.getElementById("appointmentStaff").innerHTML = staffOptions;
}


// ========================================
// 5. CUSTOMER MANAGEMENT
// ========================================

document.getElementById("customerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const email = document.getElementById("customerEmail").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter valid 10 digit phone number");
        return;
    }

    if (customers.some(c => c.phone === phone)) {
        alert("Customer already exists!");
        return;
    }

    customers.push({
        id:nextId(customers),
        name,
        phone,
        email,
        date:now()
    });

    saveData();
    this.reset();
    refreshAll();

    alert("Customer added successfully!");
});

function renderCustomers() {
    const search = document.getElementById("customerSearch").value.toLowerCase();

    let result = customers.filter(c =>
        c.name.toLowerCase().includes(search) ||
        c.phone.includes(search)
    );

    let res = "";

    result.forEach(c => {
        res += `
        <tr>
            <td>${c.id}</td>
            <td>${c.name}</td>
            <td>${c.phone}</td>
            <td>${c.email || "-"}</td>
            <td>
                <button class="action-btn delete-btn"
                onclick="deleteCustomer(${c.id})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("customerTable").innerHTML =
        res || `<tr><td colspan="5">No customers found</td></tr>`;
}

function deleteCustomer(id) {
    if (confirm("Delete customer?")) {
        customers = customers.filter(c => c.id !== id);
        saveData();
        refreshAll();
    }
}


// ========================================
// 6. STAFF MANAGEMENT
// ========================================

document.getElementById("staffForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("staffName").value.trim();
    const phone = document.getElementById("staffPhone").value.trim();
    const role = document.getElementById("staffRole").value;
    const salary = Number(document.getElementById("staffSalary").value);

    if (!/^[0-9]{10}$/.test(phone) ||
        !Number.isFinite(salary) || salary < 0) {
        alert("Enter valid staff details");
        return;
    }

    staff.push({
        id:nextId(staff),
        name,
        phone,
        role,
        salary
    });

    saveData();
    this.reset();
    refreshAll();

    alert("Staff added successfully!");
});

function renderStaff() {
    let res = "";

    staff.forEach(s => {
        res += `
        <tr>
            <td>${s.id}</td>
            <td>${s.name}</td>
            <td>${s.phone}</td>
            <td>${s.role}</td>
            <td>${money(s.salary)}</td>
            <td>
                <button class="action-btn delete-btn"
                onclick="deleteStaff(${s.id})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("staffTable").innerHTML =
        res || `<tr><td colspan="6">No staff available</td></tr>`;
}

function deleteStaff(id) {
    const used = appointments.some(a => a.staffId === id);

    if (used) {
        alert("Staff has appointment records. Cannot delete.");
        return;
    }

    if (confirm("Delete staff member?")) {
        staff = staff.filter(s => s.id !== id);
        saveData();
        refreshAll();
    }
}


// ========================================
// 7. APPOINTMENT MANAGEMENT
// ========================================

const appointmentDate = document.getElementById("appointmentDate");

function setAppointmentMinimum() {
    appointmentDate.min = today();
}

setAppointmentMinimum();

document.getElementById("appointmentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("appointmentName").value.trim();
    const phone = document.getElementById("appointmentPhone").value.trim();
    const serviceId = Number(document.getElementById("appointmentService").value);
    const staffValue = document.getElementById("appointmentStaff").value;
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;

    const service = services.find(s => s.id === serviceId);

    const staffId = staffValue ? Number(staffValue) : null;

    if (!name || !/^[0-9]{10}$/.test(phone) ||
        !service || !date || !time || date < today()) {
        alert("Enter valid appointment details");
        return;
    }

    if (staffId !== null) {
        const conflict = appointments.some(a =>
            a.staffId === staffId &&
            a.date === date &&
            a.time === time &&
            a.status === "Booked"
        );

        if (conflict) {
            alert("This staff member already has a booking at this time.");
            return;
        }
    }

    appointments.push({
        id:nextId(appointments),
        name,
        phone,
        serviceId,
        serviceName:service.name,
        staffId,
        staffName:staff.find(s => s.id === staffId)?.name || "Not Assigned",
        date,
        time,
        status:"Booked"
    });

    if (!customers.some(c => c.phone === phone)) {
        customers.push({
            id:nextId(customers),
            name,
            phone,
            email:"",
            date:now()
        });
    }

    saveData();
    this.reset();
    setAppointmentMinimum();
    refreshAll();

    alert("Appointment booked successfully!");
});

function renderAppointments() {
    let res = "";

    appointments.slice().reverse().forEach(a => {
        res += `
        <tr>
            <td>${a.id}</td>
            <td>${a.name}</td>
            <td>${a.phone}</td>
            <td>${a.serviceName}</td>
            <td>${a.staffName}</td>
            <td>${a.date}</td>
            <td>${a.time}</td>
            <td>${a.status}</td>
            <td>
                ${a.status === "Booked" ? `
                <button class="action-btn complete-btn"
                onclick="updateAppointment(${a.id}, 'Completed')">Complete</button>
                <button class="action-btn cancel-btn"
                onclick="updateAppointment(${a.id}, 'Cancelled')">Cancel</button>
                ` : "-"}
            </td>
        </tr>`;
    });

    document.getElementById("appointmentTable").innerHTML =
        res || `<tr><td colspan="9">No appointments available</td></tr>`;
}

function updateAppointment(id, status) {
    const appointment = appointments.find(a => a.id === id);

    if (!appointment) return;

    if (status === "Completed") {
        const alreadyBilled = bills.some(b => b.appointmentId === id);

        if (alreadyBilled) {
            alert("This appointment is already billed.");
            return;
        }

        alert("Generate the bill in Billing section to record payment.");
    }

    appointment.status = status;

    saveData();
    refreshAll();
}


// ========================================
// 8. BILLING MANAGEMENT
// ========================================

document.getElementById("billingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const customerName = document.getElementById("billCustomer").value.trim();
    const serviceId = Number(document.getElementById("billService").value);
    const payment = document.getElementById("billPayment").value;

    const service = services.find(s => s.id === serviceId);

    if (!customerName || !service) {
        alert("Select a valid customer and service");
        return;
    }

    const customer = customers.find(c =>
        c.name.toLowerCase() === customerName.toLowerCase()
    );

    const bill = {
        id:nextId(bills),
        customerName,
        customerId:customer?.id || null,
        serviceId,
        serviceName:service.name,
        amount:service.price,
        payment,
        date:today(),
        appointmentId:null
    };

    bills.push(bill);

    if (payment === "Credit") {
        // Pending payment is recorded, not received cash.
    }

    saveData();
    this.reset();
    refreshAll();

    generateBill(bill.id);
    alert("Bill generated successfully!");
});

function renderBills() {
    let res = "";

    bills.slice().reverse().forEach(b => {
        res += `
        <tr>
            <td>${b.id}</td>
            <td>${b.customerName}</td>
            <td>${b.serviceName}</td>
            <td>${money(b.amount)}</td>
            <td>${b.payment}</td>
            <td>${b.date}</td>
            <td>
                <button class="action-btn complete-btn"
                onclick="generateBill(${b.id})">View Bill</button>
            </td>
        </tr>`;
    });

    document.getElementById("billingTable").innerHTML =
        res || `<tr><td colspan="7">No bills available</td></tr>`;
}

function generateBill(id) {
    const b = bills.find(item => item.id === id);

    if (!b) return;

    document.getElementById("billResult").innerHTML = `
        <div class="bill-box">
            <h2>ROYAL TOUCH SALON</h2>
            <p>Beauty • Style • Confidence</p>
            <hr>
            <p>Bill Number: ${b.id}</p>
            <p>Date: ${b.date}</p>
            <p>Customer: ${b.customerName}</p>
            <hr>
            <p>Service: ${b.serviceName}</p>
            <h3>Total: ${money(b.amount)}</h3>
            <p>Payment: ${b.payment}</p>
            <hr>
            <p>Thank you for visiting!</p>
            <button class="gold-btn" onclick="window.print()">Print Bill</button>
        </div>
    `;
}


// ========================================
// 9. INVENTORY MANAGEMENT
// ========================================

document.getElementById("inventoryForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value;
    const price = Number(document.getElementById("productPrice").value);
    const stock = Number(document.getElementById("productStock").value);
    const minimum = Number(document.getElementById("productMinimum").value);

    if (!name || !category || price <= 0 ||
        !Number.isInteger(stock) || stock < 0 ||
        !Number.isInteger(minimum) || minimum < 0) {
        alert("Enter valid product details");
        return;
    }

    inventory.push({
        id:nextId(inventory),
        name,
        category,
        price,
        stock,
        minimum
    });

    saveData();
    this.reset();
    refreshAll();

    alert("Product added successfully!");
});

function renderInventory() {
    let res = "";

    inventory.forEach(p => {
        res += `
        <tr>
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${money(p.price)}</td>
            <td class="${p.stock <= p.minimum ? "low-stock" : ""}">
                ${p.stock}
            </td>
            <td>
                <button class="action-btn complete-btn"
                onclick="addStock(${p.id})">Add Stock</button>

                <button class="action-btn delete-btn"
                onclick="deleteInventory(${p.id})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("inventoryTable").innerHTML =
        res || `<tr><td colspan="6">No products found</td></tr>`;
}

function addStock(id) {
    const product = inventory.find(p => p.id === id);

    if (!product) return;

    const qty = Number(prompt("Enter additional stock quantity:"));

    if (!Number.isInteger(qty) || qty <= 0) {
        alert("Enter a valid whole number");
        return;
    }

    product.stock += qty;

    saveData();
    refreshAll();

    alert("Stock updated successfully!");
}

function deleteInventory(id) {
    if (!confirm("Delete this product?")) return;

    inventory = inventory.filter(p => p.id !== id);

    saveData();
    refreshAll();
}


// ========================================
// 10. DASHBOARD
// ========================================

function renderDashboard() {
    const todayBills = bills.filter(b => b.date === today());

    const todayIncome = todayBills
        .filter(b => b.payment !== "Credit")
        .reduce((sum, b) => sum + b.amount, 0);

    const todayBookings = appointments.filter(a =>
        a.date === today() && a.status === "Booked"
    );

    document.getElementById("totalCustomers").textContent = customers.length;

    document.getElementById("totalAppointments").textContent =
        appointments.length;

    document.getElementById("todayIncome").textContent = money(todayIncome);

    document.getElementById("totalStaff").textContent = staff.length;

    document.getElementById("totalProducts").textContent = inventory.length;

    document.getElementById("pendingAppointments").textContent =
        appointments.filter(a => a.status === "Booked").length;

    let res = "";

    todayBookings.forEach(a => {
        res += `
        <tr>
            <td>${a.name}</td>
            <td>${a.serviceName}</td>
            <td>${a.time}</td>
            <td>${a.status}</td>
        </tr>`;
    });

    document.getElementById("todayAppointments").innerHTML =
        res || `<tr><td colspan="4">No appointments today</td></tr>`;

    const low = inventory.filter(p => p.stock <= p.minimum);

    document.getElementById("stockAlerts").innerHTML =
        low.length
        ? low.map(p => `<p class="low-stock">⚠️ ${p.name}: ${p.stock} remaining</p>`).join("")
        : "<p>All products have sufficient stock.</p>";
}


// ========================================
// 11. REPORTS
// ========================================

function renderReports() {
    const totalRevenue = bills
        .filter(b => b.payment !== "Credit")
        .reduce((sum, b) => sum + b.amount, 0);

    const cashRevenue = bills
        .filter(b => b.payment === "Cash")
        .reduce((sum, b) => sum + b.amount, 0);

    const upiRevenue = bills
        .filter(b => b.payment === "UPI")
        .reduce((sum, b) => sum + b.amount, 0);

    const creditRevenue = bills
        .filter(b => b.payment === "Credit")
        .reduce((sum, b) => sum + b.amount, 0);

    document.getElementById("totalRevenue").textContent = money(totalRevenue);

    document.getElementById("cashRevenue").textContent = money(cashRevenue);

    document.getElementById("upiRevenue").textContent = money(upiRevenue);

    document.getElementById("creditRevenue").textContent = money(creditRevenue);
}


// ========================================
// 12. BACKUP
// ========================================

function downloadBackup() {
    const backup = {
        services,
        appointments,
        customers,
        staff,
        bills,
        inventory
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        {type:"application/json"}
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "royal-touch-salon-backup.json";
    a.click();

    URL.revokeObjectURL(url);
}


// ========================================
// 13. REFRESH ALL
// ========================================

function refreshAll() {
    renderServices();
    renderDropdowns();
    renderCustomers();
    renderStaff();
    renderAppointments();
    renderBills();
    renderInventory();
    renderDashboard();
    renderReports();
}

refreshAll();
showPage("dashboard");
