// ---------- VARIABLES ----------
var productGrid = document.getElementById("productGrid");
var searchInput = document.getElementById("searchInput");
var filterBtns = document.querySelectorAll(".filter-btn");
var modal = document.getElementById("productModal");
var modalImg = document.getElementById("modalImg");
var modalTitle = document.getElementById("modalTitle");
var modalDesc = document.getElementById("modalDesc");
var modalPrice = document.getElementById("modalPrice");
var closeModal = document.querySelector(".close");
var cartCount = document.getElementById("cartCount");
var cartBtn = document.querySelector(".cart-btn");

var cart = [];
var products = [];

// ---------- CATEGORY MAP ----------
var categoryMap = {
  fashion: ["men's clothing", "women's clothing"],
  home: ["jewelery"] 
};

// ---------- FILTER PRODUCTS ----------
function filterProducts(category) {
  var filtered = products.filter(function(p) {
    if (category === "all") return true;
    if (categoryMap[category]) {
      return categoryMap[category].includes(p.category);
    }
    return p.category === category;
  });
  renderProducts(filtered);
}

// ---------- FETCH PRODUCTS ----------
function fetchProducts() {
  productGrid.innerHTML = `
    <div class="loader">
      <div class="spinner"></div>
      <p>Loading products...</p>
    </div>
  `;

  fetch("https://fakestoreapi.com/products")
    .then(function(res) {
      if (!res.ok) throw new Error("HTTP error! status: " + res.status);
      return res.json();
    })
    .then(function(data) {
      products = data;
      renderProducts(products);
    })
    .catch(function(error) {
      console.error("Error fetching products:", error);
      productGrid.innerHTML = `
        <div class="error-box">
          <i class="fas fa-exclamation-triangle"></i>
          <p>Oops! Failed to load products.<br>Please check your internet connection and try again.</p>
          <button id="retryBtn">Retry</button>
        </div>
      `;
      document.getElementById("retryBtn").addEventListener("click", fetchProducts);
    });
}

// ---------- RENDER PRODUCTS ----------
function renderProducts(items) {
  productGrid.innerHTML = "";

  if (!items.length) {
    productGrid.innerHTML = `<p style="text-align:center; color:#555;">No products found.</p>`;
    return;
  }

  items.forEach(function(product) {
    var card = document.createElement("div");
    card.classList.add("product-card");
    card.dataset.category = product.category;

    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p>${product.category}</p>
      <h4>$${product.price}</h4>
    `;

    card.addEventListener("click", function() {
      openModal(product);
    });

    productGrid.appendChild(card);
  });
}

// ---------- SEARCH FUNCTION ----------
searchInput.addEventListener("input", function () {
  var query = searchInput.value.trim().toLowerCase();

  if (query === "") {
    renderProducts(products);
    return;
  }

  var filtered = products.filter(function (p) {
    return p.title.toLowerCase().includes(query);
  });

  // Show results
  renderProducts(filtered);
});


// ---------- FILTER BUTTONS ----------
filterBtns.forEach(function(btn) {
  btn.addEventListener("click", function() {
    var activeBtn = document.querySelector(".filter-btn.active");
    if (activeBtn) activeBtn.classList.remove("active");
    btn.classList.add("active");

    var category = btn.dataset.category;
    if (category === "all") {
      renderProducts(products);
    } else if (categoryMap[category]) {
      var mapped = products.filter(function(p) {
        return categoryMap[category].includes(p.category);
      });
      renderProducts(mapped);
    } else {
      var filtered = products.filter(function(p) {
        return p.category.toLowerCase().includes(category);
      });
      renderProducts(filtered);
    }
  });
});

// ---------- MODAL ----------
function openModal(product) {
  modal.style.display = "flex";
  modalImg.src = product.image;
  modalTitle.textContent = product.title;
  modalDesc.textContent = product.description;
  modalPrice.textContent = "$" + product.price;
  cartBtn.onclick = function() {
    addToCart(product);
  };
}

closeModal.onclick = function() {
  modal.style.display = "none";
};

window.onclick = function(e) {
  if (e.target === modal) {
    modal.style.display = "none";
  }
};

// ---------- CART ----------
function addToCart(product) {
  cart.push(product);
  cartCount.textContent = cart.length;
  modal.style.display = "none";
}

// ---------- MINI CART POPUP ----------
var cartPopup = document.getElementById("cartPopup");
var cartItemsDiv = document.getElementById("cartItems");
var cartTotal = document.getElementById("cartTotal");
var closeCart = document.getElementById("closeCart");
var cartIcon = document.querySelector(".floating-cart");

cartIcon.addEventListener("click", function() {
  if (cartPopup.style.display === "flex") {
    cartPopup.style.display = "none";
  } else {
    renderCartPopup();
    cartPopup.style.display = "flex";
  }
});

closeCart.addEventListener("click", function() {
  cartPopup.style.display = "none";
});

function renderCartPopup() {
  cartItemsDiv.innerHTML = "";
  var total = 0;

  cart.forEach(function(item, index) {
    total += item.price;
    var div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <img src="${item.image}" alt="${item.title}">
      <span>${item.title.slice(0, 20)}...</span>
      <button class="remove-btn" data-index="${index}">&times;</button>
    `;
    cartItemsDiv.appendChild(div);
  });

  cartTotal.textContent = total.toFixed(2);

  // Remove button
  var removeBtns = document.querySelectorAll(".remove-btn");
  removeBtns.forEach(function(btn) {
    btn.addEventListener("click", function() {
      var idx = this.dataset.index;
      cart.splice(idx, 1);
      cartCount.textContent = cart.length;
      renderCartPopup();
    });
  });
}

// ---------- INIT ----------
fetchProducts();
