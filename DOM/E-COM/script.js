// ===============================
// DOM ELEMENTS
// ===============================

const productForm = document.getElementById("productForm");
const productId = document.getElementById("productId");

const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productCategory = document.getElementById("productCategory");
const productImage = document.getElementById("productImage");
const productDescription = document.getElementById("productDescription");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const sortProducts = document.getElementById("sortProducts");

const productContainer = document.getElementById("productContainer");
const productCounter = document.getElementById("productCounter");

const emptyState = document.getElementById("emptyState");
const toast = document.getElementById("toast");

const template = document.getElementById("productTemplate");

// ===============================
// LOCAL STORAGE KEY
// ===============================

const STORAGE_KEY = "ecommerce_products";

// ===============================
// PRODUCTS ARRAY
// ===============================

let products = JSON.parse(
  localStorage.getItem(STORAGE_KEY)
) || [];

// ===============================
// TOAST
// ===============================

function showToast(message) {
  toast.textContent = message;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ===============================
// SAVE TO LOCAL STORAGE
// ===============================

function saveProducts() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(products)
  );
}

// ===============================
// CLEAR ERRORS
// ===============================

function clearErrors() {
  document.querySelectorAll(".error")
    .forEach(error => {
      error.textContent = "";
    });
}

// ===============================
// VALIDATION
// ===============================

function validateForm() {

  clearErrors();

  let isValid = true;

  if (productName.value.trim() === "") {
    document.getElementById("nameError")
      .textContent = "Product name is required";
    isValid = false;
  }

  if (
    productPrice.value.trim() === "" ||
    Number(productPrice.value) <= 0
  ) {
    document.getElementById("priceError")
      .textContent = "Enter valid price";
    isValid = false;
  }

  if (productCategory.value === "") {
    document.getElementById("categoryError")
      .textContent = "Select category";
    isValid = false;
  }

  if (productImage.value.trim() === "") {
    document.getElementById("imageError")
      .textContent = "Image URL required";
    isValid = false;
  }

  if (productDescription.value.trim() === "") {
    document.getElementById("descriptionError")
      .textContent = "Description required";
    isValid = false;
  }

  return isValid;
}

// ===============================
// RESET FORM
// ===============================

function resetForm() {

  productForm.reset();

  productId.value = "";

  clearErrors();
}

// ===============================
// UPDATE COUNTER
// ===============================

function updateCounter() {
  productCounter.textContent =
    products.length;
}

// ===============================
// EMPTY STATE
// ===============================

function updateEmptyState() {

  if (products.length === 0) {
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
  }
}

// ===============================
// RENDER PRODUCTS
// ===============================

function renderProducts(productList = products) {

  productContainer.innerHTML = "";

  const fragment =
    document.createDocumentFragment();

  productList.forEach(product => {

    const clone =
      template.content.cloneNode(true);

    const card =
      clone.querySelector(".product-card");

    card.dataset.id = product.id;

    clone.querySelector(".product-image")
      .src = product.image;

    clone.querySelector(".product-image")
      .alt = product.name;

    clone.querySelector(".category-badge")
      .textContent = product.category;

    clone.querySelector(".product-title")
      .textContent = product.name;

    clone.querySelector(".product-price")
      .textContent = `₹${product.price}`;

    clone.querySelector(".product-description")
      .textContent = product.description;

    fragment.appendChild(clone);
  });

  productContainer.appendChild(fragment);

  updateCounter();
  updateEmptyState();
}

// ===============================
// ADD PRODUCT
// ===============================

function addProduct() {

  const product = {
    id: Date.now().toString(),
    name: productName.value.trim(),
    price: Number(productPrice.value),
    category: productCategory.value,
    image: productImage.value.trim(),
    description:
      productDescription.value.trim()
  };

  products.push(product);

  saveProducts();
  renderProducts();

  resetForm();

  showToast("Product Added Successfully");
}

// ===============================
// UPDATE PRODUCT
// ===============================

function updateProduct() {

  const id = productId.value;

  const index = products.findIndex(
    product => product.id === id
  );

  if (index !== -1) {

    products[index] = {
      ...products[index],
      name: productName.value.trim(),
      price: Number(productPrice.value),
      category: productCategory.value,
      image: productImage.value.trim(),
      description:
        productDescription.value.trim()
    };

    saveProducts();

    renderProducts();

    resetForm();

    showToast("Product Updated Successfully");
  }
}

// ===============================
// EDIT PRODUCT
// ===============================

function editProduct(id) {

  const product =
    products.find(
      item => item.id === id
    );

  if (!product) return;

  productId.value = product.id;

  productName.value = product.name;
  productPrice.value = product.price;
  productCategory.value = product.category;
  productImage.value = product.image;
  productDescription.value =
    product.description;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// ===============================
// DELETE PRODUCT
// ===============================

function deleteProduct(id) {

  const confirmDelete =
    confirm(
      "Are you sure you want to delete this product?"
    );

  if (!confirmDelete) return;

  products = products.filter(
    product => product.id !== id
  );

  saveProducts();

  renderProducts();

  showToast("Product Deleted");
}

// ===============================
// SEARCH
// ===============================

function searchProducts() {

  const keyword =
    searchInput.value.toLowerCase();

  let filteredProducts =
    products.filter(product =>
      product.name
        .toLowerCase()
        .includes(keyword)
    );

  applyFilterAndSort(filteredProducts);
}

// ===============================
// FILTER + SORT
// ===============================

function applyFilterAndSort(
  customProducts = products
) {

  let result = [...customProducts];

  const selectedCategory =
    filterCategory.value;

  const selectedSort =
    sortProducts.value;

  // FILTER

  if (selectedCategory !== "all") {

    result = result.filter(product =>
      product.category === selectedCategory
    );
  }

  // SORT

  if (selectedSort === "low-high") {

    result.sort(
      (a, b) => a.price - b.price
    );

  } else if (
    selectedSort === "high-low"
  ) {

    result.sort(
      (a, b) => b.price - a.price
    );

  } else if (
    selectedSort === "a-z"
  ) {

    result.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  renderProducts(result);
}

// ===============================
// FORM SUBMIT
// ===============================

productForm.addEventListener(
  "submit",
  function (e) {

    e.preventDefault();

    if (!validateForm()) return;

    if (productId.value) {
      updateProduct();
    } else {
      addProduct();
    }
  }
);

// ===============================
// EVENT DELEGATION
// ===============================

productContainer.addEventListener(
  "click",
  function (e) {

    const card =
      e.target.closest(".product-card");

    if (!card) return;

    const id = card.dataset.id;

    if (
      e.target.closest(".edit-btn")
    ) {

      editProduct(id);
    }

    if (
      e.target.closest(".delete-btn")
    ) {

      deleteProduct(id);
    }
  }
);

// ===============================
// SEARCH
// ===============================

searchInput.addEventListener(
  "input",
  searchProducts
);

// ===============================
// FILTER
// ===============================

filterCategory.addEventListener(
  "change",
  () => applyFilterAndSort()
);

// ===============================
// SORT
// ===============================

sortProducts.addEventListener(
  "change",
  () => applyFilterAndSort()
);

// ===============================
// INITIAL LOAD
// ===============================

renderProducts();