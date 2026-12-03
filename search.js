// DELETE THIS.  FOR testing use: http://127.0.0.1:5500/search.html?name=pi

renderPage();

function renderPage() {
    const params = new URLSearchParams(window.location.search);

    const recipeName = params.get("name"); // Get the recipe name from the URL

    if (recipeName) {
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(recipeName)}`; // Encode the recipe name to handle special characters
        fetchRecipes(url);
    }
}


function fetchRecipes(url) {
    // fetch the recipe so we can display it on the page
    fetch(url)
    .then((response) => { // ensure we are able to get a response from the API
      if (!response.ok) { // response.ok checks whether the HTTP status code indicates success (200–299)
        throw new Error("Couldn't load recipe :("); // creates an error and rejects the promise chain, skipping the remaining code in this .then() callback
      }
      return response.json();
    })
    .then((recipeList) => {
      // check if the API returned any recipes
      if (!recipeList.meals) {
        const display = document.getElementById("results-recipes-list");
        display.textContent = `No recipes found`;
        return;
      }

      renderResults(recipeList.meals); // put list of results recipes on the page
      renderRecentlyViewed(); // put list of recently viewed recipes on the page
    })
    .catch((error) => { // This triggers when a promise anywhere earlier in this chain is rejected
      const display = document.getElementById("results-recipes-list");
      display.textContent = `There was an error retrieving the recipes: ${error.message}`;
    }
  );
} 

// get the string from the url 

// call the API using the string to search for any recipes 

// display the recipe(s) on the page with their individual cards

// each card wil include the recipe name, image, and a link to the recipe page.

function renderResults(recipesList) {
    const resultsRecipesList = document.getElementById("results-recipes-list");

    // list all of the recipes in the response
    for (let i = 0; i < recipesList.length; i++) {
    // create a card and add the random recipe's information
    const listItem = document.createElement("li");
    listItem.className = "results-recipe";
    listItem.id = "results-recipe";
    listItem.addEventListener("click", resultsRecipeClick);

    listItem.innerHTML =  `
        <div class="results-recipe-card">
        <h4 class="results-recipe-name">${recipesList[i].strMeal}</h4>
        <img id="results-recipe-image" src = ${recipesList[i].strMealThumb}>
        </div>
    `;

    // add the recipe name and recipe image to the card
    resultsRecipesList.appendChild(listItem);
    }
}

function resultsRecipeClick(event) {
  const recipeName = event.currentTarget.querySelector(".results-recipe-name").textContent;
  fetchRecipe(`https://www.themealdb.com/api/json/v1/1/search.php?s=${recipeName}`);
}




function renderRecentlyViewed() {
  const recentlyViewedArray = JSON.parse(localStorage.getItem("recentlyViewed")) || []; // if there are no previously saved data (aka a user's first time), set recentlyViewedArray to an empty array

  if (recentlyViewedArray.length === 0 ) {
    return; // don't need to update the section if there are no recently viewed recipes, or if the current recipe is already in the recently viewed list
  }

  // otherwise display the recently viewed recipes on the page
  const recentlyViewed = document.getElementById("recently-viewed-recipes-list");
  recentlyViewed.innerHTML = "";

  for (let i = 0; i < recentlyViewedArray.length; i++) {
    // get the recipe information from the API for each of the recipes
    const recipeUrl = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recentlyViewedArray[i]}`;

    fetch(recipeUrl)
      .then((response) => { 
        if (!response.ok) { 
          throw new Error("Couldn't find any recently viewed recipes"); 
        }
        return response.json();
      })
      .then((recipe) => {
        // create a card and add the recipe's information
        const listItem = document.createElement("li");
        listItem.className = "recently-viewed-recipe";
        listItem.id = "recently-viewed-recipe";
        listItem.addEventListener("click", recentlyViewedRecipeClick); // add an event listener to the card so that when it is clicked, we can pull up that recipe

        listItem.innerHTML =  `
          <div class="recently-viewed-recipe-card">
            <h4 class="recently-viewed-recipe-name">${recipe.meals[0].strMeal}</h4>
            <img id="recently-viewed-recipe-image" src = ${recipe.meals[0].strMealThumb}>
          </div>
        `;

        // add the recipe name and recipe image to the card
        recentlyViewed.appendChild(listItem);
      })
      .catch((error) => { // This triggers when a promise anywhere earlier in this chain is rejected
        const display = document.getElementById("recently-viewed-recipes");
        display.textContent = `There was an error retrieving recently viewed recipes: ${error.message}`;
      }
    ); 
  }
}  // TODO WHen rendering the recently viewed section, the recipe cards sometimes rearrange???

function recentlyViewedRecipeClick(event) {
  const recipeName = event.currentTarget.querySelector(".recently-viewed-recipe-name").textContent;
  fetchRecipe(`https://www.themealdb.com/api/json/v1/1/search.php?s=${recipeName}`);
}
