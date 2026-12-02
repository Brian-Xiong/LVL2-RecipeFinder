renderPage();

function renderPage() {
    const params = new URLSearchParams(window.location.search);

    const recipeName = params.get("name"); // Get the recipe name from the URL

    if (recipeName) {
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${recipeName}`
        fetchRecipe(url);
    }
}

// get the string from the url 

// call the API using the string to search for any recipes 

// display the recipe(s) on the page with their individual cards

// each card wil include the recipe name, image, and a link to the recipe page.


