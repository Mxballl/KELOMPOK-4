let products = [
    { id: 1, name: 'Produk A', price: 10000 },
    { id: 2, name: 'Produk B', price: 15000 },
    { id: 3, name: 'Produk C', price: 20000 }
];
let cart = [];
let total = 0;
let nextProductId = 4;
let history = [];
let changeCalculated = false;

function removeFromCart(index) {
    const item = cart[index];
    total -= item.price * item.quantity;
    cart.splice(index, 1);
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    cartItems.innerHTML = '';
    cart.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `${item.name} x${item.quantity} - Rp ${item.price * item.quantity} <button class="remove-btn" onclick="removeFromCart(${index})">Hapus</button>`;
        cartItems.appendChild(li);
    });
    totalPrice.textContent = total.toLocaleString('id-ID');
}

document.addEventListener('DOMContentLoaded', function() {
    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    const checkoutBtn = document.getElementById('checkout-btn');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const addProductBtn = document.getElementById('add-product-btn');
    const newProductName = document.getElementById('new-product-name');
    const newProductPrice = document.getElementById('new-product-price');
    const viewHistoryBtn = document.getElementById('view-history-btn');

    renderProducts();

    addProductBtn.addEventListener('click', function() {
        const name = newProductName.value.trim();
        const price = parseInt(newProductPrice.value);
        if (name && price > 0) {
            addProduct(name, price);
            newProductName.value = '';
            newProductPrice.value = '';
        } else {
            alert('Masukkan nama produk dan harga yang valid!');
        }
    });

    checkoutBtn.addEventListener('click', function() {
        if (cart.length > 0) {
            openPaymentModal();
        } else {
            alert('Keranjang kosong!');
        }
    });

    viewHistoryBtn.addEventListener('click', openHistoryModal);

    clearCartBtn.addEventListener('click', function() {
        if (confirm('Apakah Anda yakin ingin membersihkan keranjang?')) {
            cart = [];
            total = 0;
            updateCartDisplay();
        }
    });

    const paidAmount = document.getElementById('paid-amount');
    paidAmount.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            if (!changeCalculated) {
                document.getElementById('calculate-change-btn').click();
                changeCalculated = true;
            } else {
                document.getElementById('confirm-payment-btn').click();
            }
        }
    });

    function addProduct(name, price) {
        products.push({ id: nextProductId++, name, price });
        renderProducts();
    }

    function editProduct(id, newName, newPrice) {
        const product = products.find(p => p.id === id);
        if (product) {
            product.name = newName;
            product.price = newPrice;
            renderProducts();
        }
    }

    function deleteProduct(id) {
        products = products.filter(p => p.id !== id);
        renderProducts();
    }

    function renderProducts() {
        const productList = document.getElementById('product-list');
        productList.innerHTML = '';
        products.forEach(product => {
            const div = document.createElement('div');
            div.className = 'product';
            div.dataset.id = product.id;
            div.dataset.name = product.name;
            div.dataset.price = product.price;

            const span = document.createElement('span');
            span.textContent = `${product.name} - Rp ${product.price.toLocaleString('id-ID')}`;

            const actions = document.createElement('div');
            actions.className = 'actions';

            const addBtn = document.createElement('button');
            addBtn.className = 'add-btn';
            addBtn.textContent = 'Tambah';
            addBtn.addEventListener('click', function() {
                addToCart(product.id, product.name, product.price);
                updateCartDisplay();
            });

            const editBtn = document.createElement('button');
            editBtn.className = 'edit-btn';
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', function() {
                const newName = prompt('Nama baru:', product.name);
                const newPrice = parseInt(prompt('Harga baru:', product.price));
                if (newName && newPrice > 0) {
                    editProduct(product.id, newName, newPrice);
                }
            });

            actions.appendChild(addBtn);
            actions.appendChild(editBtn);
            div.appendChild(span);
            div.appendChild(actions);
            productList.appendChild(div);
        });
    }

    function addToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }
        total += price;
    }

    function removeFromCart(index) {
        const item = cart[index];
        total -= item.price * item.quantity;
        cart.splice(index, 1);
        updateCartDisplay();
    }

    function updateCartDisplay() {
        cartItems.innerHTML = '';
        cart.forEach((item, index) => {
            const li = document.createElement('li');
            li.innerHTML = `${item.name} x${item.quantity} - Rp ${item.price * item.quantity} <button class="remove-btn" onclick="removeFromCart(${index})">Hapus</button>`;
            cartItems.appendChild(li);
        });
        totalPrice.textContent = total.toLocaleString('id-ID');
    }

    function addToHistory(cartItems, totalAmount, paidAmount, changeAmount) {
        const now = new Date();
        const timeString = now.toLocaleString('id-ID');
        history.push({
            items: [...cartItems],
            total: totalAmount,
            paid: paidAmount,
            change: changeAmount,
            time: timeString
        });
        updateHistoryDisplay();
    }

    function updateHistoryDisplay() {
        const historyItems = document.getElementById('history-items');
        historyItems.innerHTML = '';
        history.forEach(entry => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${entry.time}</strong><br>Items: ${entry.items.map(item => `${item.name} x${item.quantity}`).join(', ')}<br>Total: Rp ${entry.total.toLocaleString('id-ID')}<br>Dibayar: Rp ${entry.paid.toLocaleString('id-ID')}<br>Kembalian: Rp ${entry.change.toLocaleString('id-ID')}`;
            historyItems.appendChild(li);
        });
    }

    function openPaymentModal() {
        const modal = document.getElementById('payment-modal');
        const modalTotal = document.getElementById('modal-total');
        const paidAmount = document.getElementById('paid-amount');
        const changeResult = document.getElementById('change-result');
        const calculateBtn = document.getElementById('calculate-change-btn');
        const confirmBtn = document.getElementById('confirm-payment-btn');
        const closeBtn = document.querySelector('.close');
        const calcBtns = document.querySelectorAll('.calc-btn');

        modalTotal.textContent = total.toLocaleString('id-ID');
        paidAmount.value = '0';
        changeResult.textContent = '';
        changeResult.style.display = 'none';
        confirmBtn.style.display = 'none';
        modal.style.display = 'block';
        paidAmount.focus();
        changeCalculated = false;

        paidAmount.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            changeCalculated = false; // Reset when input changes
        });

        calcBtns.forEach(btn => {
            btn.onclick = function() {
                const value = this.dataset.value;
                if (value === 'clear') {
                    paidAmount.value = '0';
                } else if (value === 'backspace') {
                    paidAmount.value = paidAmount.value.slice(0, -1) || '0';
                } else {
                    if (paidAmount.value === '0') {
                        paidAmount.value = value;
                    } else {
                        paidAmount.value += value;
                    }
                }
                paidAmount.focus();
            };
        });

        calculateBtn.onclick = function() {
            const paidAmountValue = parseInt(paidAmount.value);
            if (isNaN(paidAmountValue) || paidAmountValue < 0) {
                alert('Masukkan jumlah yang valid!');
                return;
            }
            if (paidAmountValue >= total) {
                const change = paidAmountValue - total;
                changeResult.textContent = `Kembalian: Rp ${change.toLocaleString('id-ID')}`;
                changeResult.style.display = 'block';
                confirmBtn.style.display = 'block';
            } else {
                alert('Jumlah dibayar kurang!');
            }
        };

        confirmBtn.onclick = function() {
            const paid = parseInt(paidAmount.value);
            if (paid >= total) {
                const change = paid - total;
                changeResult.textContent = `Kembalian: Rp ${change.toLocaleString('id-ID')}`;
                addToHistory(cart, total, paid, change);
                alert('Pembayaran berhasil!');
                cart = [];
                total = 0;
                updateCartDisplay();
                modal.style.display = 'none';
            } else {
                alert('Jumlah dibayar kurang!');
            }
        };

        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };

        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        };
    }

    function openHistoryModal() {
        const modal = document.getElementById('history-modal');
        const closeBtn = modal.querySelector('.close');

        updateHistoryDisplay();
        modal.style.display = 'block';

        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };

        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        };
    }
});
