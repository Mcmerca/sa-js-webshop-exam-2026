
//Elementhämtning
const statusEl = document.getElementById("status-message")
const productsGrid = document.getElementById("product-grid")
const searchInput = document.getElementById("search-input")
const categorySelector = document.getElementById("category-select")
const sortSelector = document.getElementById("sort-select")
const cartDrawer = document.getElementById("cart-drawer")
const cartOpenBtn = document.getElementById("cart-toggle-btn")
const cartCloseBtn = document.getElementById("cart-close-btn")
const toCart = document.getElementById("to-cart-btn")
const cartCount = document.getElementById("cart-count")
const cartItemsContainer = document.getElementById("cart-items")
const cartTotal = document.getElementById("cart-total")
const checkoutBtn = document.getElementById("checkout-btn")

const apiUrl = "https://dummyjson.com/products";

let allProducts = []

const fetchProducts = async (url) => {

    setStatus(statusEl, "loading");

    try {
        const response = await fetch(url);

        if (!response.ok) {
            const statusText = response.statusText || "HTTP-fel";
            throw new Error(`${response.status}: ${statusText}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.products)) {
            throw new Error("Oväntat format, objektet innehåller inga produkter");
        }

        setStatus(statusEl, "finished");
        return data.products;

    } catch (error) {
        console.error(error);
        const userMessage = `${error.message}. Försök att ladda om`;
        setStatus(statusEl, "error", userMessage);
        return null;
    }
}

//Modulär hjälpfunktion för att sätta status på ett DOM-element
const setStatus = (domEl, state, message) => {
    if (!domEl) {
        console.error("DOM element is either null or doesn't exist in this scope");
        return;
    }

    switch (state) {
        case "loading":
            domEl.hidden = false;
            domEl.textContent = "";
            domEl.classList.add("loader");
            break;

        case "error":
            domEl.hidden = false;
            domEl.textContent = message;
            domEl.classList.remove("loader");
            break;

        case "no matches":
            domEl.hidden = false;
            domEl.textContent = message;
            domEl.classList.remove("loader");
            break

        case "finished":
            domEl.hidden = true;
            domEl.textContent = "";
            domEl.classList.remove("loader");
            break;

        default:
            console.error(`Unknown status state: "${state}"`);
            break;
    }
};

//Dynamisk hämtning och skapande av produktkort
const renderProducts = (productArr) => {
    if (!Array.isArray(productArr) || !productsGrid) {
        return
    }
    productsGrid.textContent = ""
    if (productArr.length === 0) {
        setStatus(statusEl, "no matches", "No matches found")
        return
    }
    setStatus(statusEl, "finished")

    productArr.forEach(product => {
        const card = document.createElement("div")
        card.classList.add("product-card")

        const info = document.createElement("div");
        info.classList.add("product-info");

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title || "Product image";

        const title = document.createElement("h3");
        title.classList.add("product-title");
        title.textContent = product.title

        const description = document.createElement("p")
        description.classList.add("product-description")
        description.textContent = product.description

        const category = document.createElement("p")
        category.classList.add("product-category")
        category.textContent = `Category: ${product.category}`

        const rating = document.createElement("p")
        rating.classList.add("product-rating")
        rating.textContent = `Rating: ${product.rating}`

        const price = document.createElement("p")
        price.classList.add("product-price")
        price.textContent = `Price: $${product.price}`

        const cartBtn = document.createElement("button")
        cartBtn.classList.add("to-cart-btn")
        cartBtn.type = "button"
        cartBtn.textContent = "Add to cart"
        cartBtn.dataset.productId = String(product.id)
        cartBtn.addEventListener("click", () => {
            addToCart(product.id)
            toggleCart(true)
        })


        info.append(title, description, category, rating, price, cartBtn)
        card.append(image, info)
        productsGrid.appendChild(card)
    });
}

//Dynamiska kategorier
const renderCategories = (productList) => {
    if (!Array.isArray(productList) || !categorySelector) {
        return
    }

    const allCategories = productList.map((product) => product.category)
    const uniqueCategories = new Set(allCategories)

    uniqueCategories.forEach((category) => {
        if (typeof category !== "string" || category.trim() === "") {
            return
        }

        const trimmed = category.trim();
        const label = trimmed
            .replaceAll("-", " ")
            .split(/\s+/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

        categorySelector.add(new Option(label, category));

    })

}

// Filtreringsfunktion
const categoryFiltering = (productList) => {
    if (!Array.isArray(productList) || !categorySelector) {
        return []
    }

    const selectedCategory = categorySelector.value

    const filteredList = productList.filter((item) => {
        if (selectedCategory === "all" || selectedCategory === item.category) {
            return true
        } else {
            return false
        }
    })

    return filteredList
}

//Sökfunktion
const searchFiltering = (productList) => {
    if (!Array.isArray(productList) || !searchInput) {
        return []
    }

    const searchQuery = searchInput.value.trim().toLowerCase()

    if (searchQuery === "") {
        return productList
    }

    return productList.filter((product) => {
        //felhantering inuti matchning
        if (!product || typeof product.title !== "string") {
            return false
        }

        return product.title.trim().toLowerCase().includes(searchQuery)
    })

}

//Uppslagsverk för sorteringsfunktionen
const sortOptions = {
    priceAscending: (a, b) => a.price - b.price,
    priceDescending: (a, b) => b.price - a.price,
    ratingAscending: (a, b) => a.rating - b.rating,
    ratingDescending: (a, b) => b.rating - a.rating,
    titleAscending: (a, b) => a.title.localeCompare(b.title, "en"),
    titleDescending: (a, b) => b.title.localeCompare(a.title, "en")
}

//Sorteringsfunktion
const sortProducts = (productList, option) => {
    if (!Array.isArray(productList)) {
        return []
    }

    const newArr = [...productList]
    const compare = sortOptions[option]

    if (compare === undefined) {
        return newArr
    }

    return newArr.sort(compare)
}

//Hjälpfunktion för initiering av sök, filtrering & sortering
const applyFilters = () => {
    const byCategory = categoryFiltering(allProducts)
    const bySearch = searchFiltering(byCategory)
    const bySort = sortProducts(bySearch, sortSelector.value)
    renderProducts(bySort)
}

//Varukorg-logik
let cart = []
let activeProductId = null

const getProductById = (productId) => {
    return allProducts.find(product => product.id === productId)
}

const addToCart = (productId) => {
    const product = getProductById(productId)

    if (!product) return

    const existingItem = cart.find(product => product.id === productId)

    if (existingItem) {
        existingItem.quantity += 1
    } else {
        cart.push({ id: productId, quantity: 1 })
    }

    commitCart()
}

const removeFromCart = (productId) => {
    cart = cart.filter((product) => product.id !== productId)
    commitCart()
}

const decreaseQuantity = (productId) => {
    const existingItem = cart.find(product => product.id === productId)

    if (!existingItem) return

    existingItem.quantity -= 1

    if (existingItem.quantity <= 0) {
        removeFromCart(productId)
        return
    }

    commitCart()
}

const updateCartBadge = () => {
    const totalCount = cart.reduce((sum, product) => sum + product.quantity, 0)
    cartCount.textContent = totalCount
}

const renderCartItems = () => {
    cartItemsContainer.replaceChildren()

    if (cart.length === 0) {
        const emptyCartMsg = document.createElement("p")
        emptyCartMsg.textContent = "Your cart is empty"
        emptyCartMsg.classList.add("cart-empty")
        cartItemsContainer.appendChild(emptyCartMsg)
        return
    }

    cart.forEach((item) => {
        const product = getProductById(item.id)
        if (!product) return

        const row = document.createElement("div")
        row.classList.add("cart-item")

        const img = document.createElement("img")
        img.src = product.thumbnail
        img.alt = product.title
        img.classList.add("cart-item-thumb")

        const infoWrapper = document.createElement("div")
        infoWrapper.classList.add("cart-item-info")

        const title = document.createElement("h4")
        title.classList.add("cart-item-title")
        title.textContent = product.title

        const price = document.createElement("span")
        price.textContent = `$${product.price}/pcs`
        price.classList.add("cart-item-unit-price")

        const controlWrapper = document.createElement("div")
        controlWrapper.classList.add("cart-item-controls")

        const minusBtn = document.createElement("button")
        minusBtn.type = "button"
        minusBtn.textContent = "-"
        minusBtn.classList.add("cart-qty-btn")
        minusBtn.addEventListener("click", () => decreaseQuantity(item.id))

        const quantity = document.createElement("span")
        quantity.textContent = `Qty: ${item.quantity}`
        quantity.classList.add("cart-item-qty")

        const plusBtn = document.createElement("button")
        plusBtn.type = "button"
        plusBtn.textContent = "+"
        plusBtn.classList.add("cart-qty-btn")
        plusBtn.addEventListener("click", () => addToCart(item.id))

        const removeBtn = document.createElement("button")
        removeBtn.type = "button"
        removeBtn.textContent = "🗑️"
        removeBtn.classList.add("cart-remove-btn")
        removeBtn.addEventListener("click", () => removeFromCart(item.id))

        const subTotal = document.createElement("span")
        subTotal.classList.add("cart-item-subtotal")
        subTotal.textContent = `$${(product.price * item.quantity).toFixed(2)}`

        infoWrapper.append(title, price)
        controlWrapper.append(minusBtn, quantity, plusBtn)
        row.append(img, infoWrapper, controlWrapper, removeBtn, subTotal)
        cartItemsContainer.appendChild(row)

    })
}

const calculateCartTotal = () => {
    const totalPrice = cart.reduce((sum, item) => {
        const product = getProductById(item.id)

        if (!product) return sum

        return sum + product.price * item.quantity
    }, 0)

    return (totalPrice).toFixed(2)
}

const CART_STORAGE_KEY = "shopping_cart_v1"

const isValidCartItem = (item) => {
    return (
        typeof item === "object" &&
        item !== null &&
        Number.isInteger(item.id) &&
        item.id > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    )
}

const saveCart = (cartItems) => {
    if (!Array.isArray(cartItems)) {
        console.warn("saveCart cancelled: An array is expected")
        return false
    }

    try {
        if (cartItems.length === 0) {
            localStorage.removeItem(CART_STORAGE_KEY)
            return true
        }

        const serialized = JSON.stringify(cartItems)
        localStorage.setItem(CART_STORAGE_KEY, serialized)
        return true
    } catch (error) {
        console.error("Couldn't save shopping cart to localStorage:", error)
        return false
    }
}

const loadCart = () => {
    try {
        const rawValue = localStorage.getItem(CART_STORAGE_KEY)
        if (rawValue === null) {
            return []
        }

        const parsed = JSON.parse(rawValue)
        if (!Array.isArray(parsed)) {
            localStorage.removeItem(CART_STORAGE_KEY)
            return []
        }

        const sanitizedCart = parsed.filter(isValidCartItem)
        if (sanitizedCart.length !== parsed.length) {
            saveCart(sanitizedCart)
        }

        return sanitizedCart
    } catch (error) {
        console.error("Corrupt data in saved shopping cart, resetting: ", error)
        localStorage.removeItem(CART_STORAGE_KEY)
        return []
    }
}

const orderConfirmation = () => {
    if (cart.length === 0) {
        return
    }
    alert(`An order valued at $${calculateCartTotal()} is confirmed, and in progress.`)
    cart = []
    commitCart()
    toggleCart(false)
}

const commitCart = () => {
    saveCart(cart)
    syncCart()
}

const syncCart = () => {
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0
    }
    updateCartBadge()
    renderCartItems()
    cartTotal.textContent = `$ ${calculateCartTotal()}`
}

const toggleCart = (isOpen) => {
    cartDrawer.hidden = !isOpen
}

const initCart = () => {
    cartOpenBtn.addEventListener("click", () => toggleCart(true))
    cartCloseBtn.addEventListener("click", () => toggleCart(false))

    toCart?.addEventListener("click", () => {
        if (activeProductId === null) return
        addToCart(activeProductId)
        toggleCart(true)
    })

    const loadedCart = loadCart()
    const validCatalogCart = loadedCart.filter((item) => getProductById(item.id) !== undefined)

    cart = validCatalogCart
    if (validCatalogCart.length !== loadedCart.length) {
        saveCart(cart)
    }

    syncCart()
}

//Initieringsskript
const initApp = async () => {
    const products = await fetchProducts(apiUrl);

    if (!Array.isArray(products)) {
        return;
    } else {
        allProducts = products;
        renderProducts(allProducts)
        renderCategories(allProducts)
        searchInput.disabled = false
        categorySelector.disabled = false
        sortSelector.disabled = false
        initCart()
    }

};

//Eventlyssnare
document.addEventListener("DOMContentLoaded", initApp)
categorySelector.addEventListener("change", applyFilters)
searchInput.addEventListener("input", applyFilters)
sortSelector.addEventListener("change", applyFilters)
checkoutBtn?.addEventListener("click", orderConfirmation)



