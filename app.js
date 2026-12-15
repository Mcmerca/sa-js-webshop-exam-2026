//Elementhämtning
const statusEl = document.getElementById("status-message")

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

//Initieringsskript
const initApp = async () => {
    const products = await fetchProducts(apiUrl);

    if (Array.isArray(products)) {
        allProducts = products;
    }

    console.log("allProducts:", allProducts);
};

document.addEventListener("DOMContentLoaded", initApp)