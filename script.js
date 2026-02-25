let vehiclesData = [];
let cart = [];

// 1. CARGA DE DATOS
async function loadVehicles() {
    const spinner = document.getElementById('loadingSpinner');
    const container = document.getElementById('productsContainer');
    
    try {
        const response = await fetch('https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json');
        vehiclesData = await response.json();
        displayVehicles(vehiclesData);
    } catch (error) {
        container.innerHTML = `<div class="alert alert-danger">Error al cargar vehículos: ${error.message}</div>`;
    } finally {
        spinner.style.display = 'none';
    }
}

// 2. MOSTRAR VEHÍCULOS
function displayVehicles(data) {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';

    data.forEach(vehicle => {
        const card = `
            <div class="col-md-4 col-sm-6 mb-4">
                <div class="card h-100 shadow-sm">
                    <img src="${vehicle.imagen}" class="card-img-top" alt="${vehicle.modelo}" loading="lazy">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${vehicle.marca} ${vehicle.modelo}</h5>
                        <p class="card-text">Categoría: ${vehicle.categoria}</p>
                        <p class="fw-bold text-primary fs-4">$${vehicle.precio_venta.toLocaleString()}</p>
                        <button class="btn btn-primary mt-auto viewDetailsBtn" data-codigo="${vehicle.codigo}">
                            Ver Detalles / Comprar
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

// 3. GESTIÓN DE EVENTOS (Delegación)
document.getElementById('productsContainer').addEventListener('click', (e) => {
    if (e.target.classList.contains('viewDetailsBtn')) {
        const codigo = parseInt(e.target.getAttribute('data-codigo'));
        const vehicle = vehiclesData.find(v => v.codigo === codigo);
        showQuantityModal(vehicle);
    }
});

function showQuantityModal(vehicle) {
    const modal = new bootstrap.Modal(document.getElementById('quantityModal'));
    document.getElementById('modalVehicleTitle').innerText = `${vehicle.marca} ${vehicle.modelo}`;
    document.getElementById('modalVehicleImg').src = vehicle.imagen;
    
    const details = document.getElementById('modalVehicleDetails');
    details.innerHTML = `
        <li class="list-group-item"><strong>Precio:</strong> $${vehicle.precio_venta.toLocaleString()}</li>
        <li class="list-group-item"><strong>Categoría:</strong> ${vehicle.categoria}</li>
        <li class="list-group-item"><strong>Año:</strong> 2024</li>
    `;

    document.getElementById('addToCartBtn').onclick = () => {
        const qty = parseInt(document.getElementById('quantityInput').value);
        if (qty > 0) {
            addItemToCart(vehicle, qty);
            modal.hide();
        }
    };
    modal.show();
}

// 4. CARRITO
function addItemToCart(vehicle, quantity) {
    const existing = cart.find(item => item.codigo === vehicle.codigo);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ ...vehicle, quantity });
    }
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cartItems');
    let total = 0;
    let count = 0;
    container.innerHTML = '';

    cart.forEach(item => {
        const subtotal = item.precio_venta * item.quantity;
        total += subtotal;
        count += item.quantity;

        container.innerHTML += `
            <div class="d-flex align-items-center mb-2 p-2 border-bottom">
                <img src="${item.imagen}" class="cart-item-img me-2">
                <div class="flex-grow-1">
                    <small class="d-block fw-bold">${item.marca} ${item.modelo}</small>
                    <small>Cant: ${item.quantity} x $${item.precio_venta.toLocaleString()}</small>
                </div>
                <span class="fw-bold">$${subtotal.toLocaleString()}</span>
            </div>
        `;
    });

    document.getElementById('cartTotal').innerText = total.toLocaleString();
    document.getElementById('cartCount').innerText = count;
}

// 5. PAGO Y PDF
document.getElementById('checkoutBtn').onclick = () => {
    if(cart.length === 0) return alert("El carrito está vacío");
    new bootstrap.Modal(document.getElementById('paymentModal')).show();
};

document.getElementById('processPaymentBtn').onclick = () => {
    const nombre = document.getElementById('payName').value;
    if(!nombre) return alert("Ingresa tu nombre");

    generateInvoice(nombre);
    alert("¡Pago Exitoso! Su factura se ha generado.");
    cart = [];
    updateCartUI();
    bootstrap.Modal.getInstance(document.getElementById('paymentModal')).hide();
    bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();
};

function generateInvoice(nombre) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("FACTURA DE COMPRA - GarageOnline", 20, 20);
    doc.setFontSize(12);
    doc.text(`Cliente: ${nombre}`, 20, 40);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 50);

    let y = 70;
    doc.text("Vehículo", 20, y);
    doc.text("Cant.", 100, y);
    doc.text("Subtotal", 150, y);
    
    doc.line(20, y+2, 190, y+2);
    y += 10;

    cart.forEach(item => {
        doc.text(`${item.marca} ${item.modelo}`, 20, y);
        doc.text(`${item.quantity}`, 100, y);
        doc.text(`$${(item.precio_venta * item.quantity).toLocaleString()}`, 150, y);
        y += 10;
    });

    doc.setFontSize(14);
    doc.text(`TOTAL PAGADO: $${document.getElementById('cartTotal').innerText}`, 120, y + 10);
    
    doc.save(`Factura_GarageOnline_${nombre}.pdf`);
}

// 6. FILTRO DE BÚSQUEDA
document.getElementById('searchInput').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = vehiclesData.filter(v => 
        v.marca.toLowerCase().includes(term) || 
        v.modelo.toLowerCase().includes(term) ||
        v.categoria.toLowerCase().includes(term)
    );
    displayVehicles(filtered);
});

// 7. TESTING AUTOMATIZADO
function runTests() {
    console.log("--- INICIANDO PRUEBAS UNITARIAS ---");
    
    // Test 1: Datos cargados
    if (Array.isArray(vehiclesData)) {
        console.log("TEST 1: Carga de Datos ✅");
    } else {
        console.error("TEST 1: Carga de Datos ❌");
    }

    // Test 2: Adición al carrito
    const testVehicle = { codigo: 999, marca: "Test", modelo: "Car", precio_venta: 1000 };
    addItemToCart(testVehicle, 1);
    if (cart.find(i => i.codigo === 999)) {
        console.log("TEST 2: Añadir al Carrito ✅");
    } else {
        console.error("TEST 2: Añadir al Carrito ❌");
    }

    console.log("--- FIN DE LAS PRUEBAS ---");
}

document.addEventListener('DOMContentLoaded', () => {
    loadVehicles().then(() => {
        runTests();
    });
});