const apiUrl = "https://dummyjson.com/products";

let allProducts = []


const fetchProducts = async (url) => {
    //Funktion för loading state
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`${response.status}: ${response.statusText}`);
            //Lägg till en feltext på sidan som visar response status och status text för användaren
        }

        const data = await response.json();

        if (!Array.isArray(data.products)) {
            throw new Error("Oväntat format, objektet innehåller inga produkter")
        }

        return data.products;

    } catch (error) {
        console.error(error);
        return null
    } finally {
        //stänga loading state
    }
}

//Initierings skript
const initApp = async () => {
    const products = await fetchProducts(apiUrl)
    if (!Array.isArray(products)) {
        return []
    }
    allProducts = products  
    console.log(allProducts);
    
}

document.addEventListener("DOMContentLoaded", initApp)