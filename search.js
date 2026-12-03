renderPage();

function renderPage() {
    const params = new URLSearchParams(window.location.search);

    const recipeName = params.get("name"); // Get the recipe name from the URL

    if (recipeName) {
//        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${recipeName}`
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=p`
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

    // this will run as long as the previous .then() is successful
    .then((recipeList) => {
//DELETE THIS      renderRecipe(recipeList.meals[0]); // put the recipe information on the page
console.log(recipeList.meals[0]);
      renderRecommended(recipeList.meals[0]); // put list of recommended recipes on the page
      renderRecentlyViewed(); // put list of recently viewed recipes on the page
      saveRecipe(recipeList.meals[0].idMeal);; // Save this recipe to local storage so we can later display it on the recently viewed list
    })
    .catch((error) => { // This triggers when a promise anywhere earlier in this chain is rejected
      const display = document.getElementById("recipe-name");
      display.textContent = `There was an error retrieving the recipe: ${error.message}`;
    }
  );
} 

// get the string from the url 

// call the API using the string to search for any recipes 

// display the recipe(s) on the page with their individual cards

// each card wil include the recipe name, image, and a link to the recipe page.

function renderRecommended(recipe) {
  // this function will display up to four recipes that share the same category
  const recipeListsByCategory = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${recipe.strCategory}`;
  const array = [recipe.idMeal]; // this array will hold our references to our current recipe and related recipes.  We will check against this array to ensure we don't find any duplicate recipes

  fetch(recipeListsByCategory)
    .then((response) => { 
      if (!response.ok) { 
        throw new Error("Couldn't find any recommended recipes"); 
      }
      return response.json();
    })
    .then((list) => {
      // randomly find 4 recipes from our total list of recommended recipes by category
      const recommendedRecipesList = document.getElementById("recommended-recipes-list");
      recommendedRecipesList.innerHTML = "";

      for (let i = 0; i < 4; i++) {
        const targetedIndex = Math.floor(Math.random() * list.meals.length); 

        // check to make sure that we don't have any duplicate recipe's based on the propety: idMeal
        if (array.includes(list.meals[targetedIndex].idMeal)) { 
          i--; // if there is a duplicate, randomize again and check if this new recipe is in the array again
          continue;
        }
        array.push(list.meals[targetedIndex].idMeal);

        // create a card and add the random recipe's information
        const listItem = document.createElement("li");
        listItem.className = "recommended-recipe";
        listItem.id = "recommended-recipe";
        listItem.addEventListener("click", recommendedRecipeClick);

        listItem.innerHTML =  `
          <div class="recommended-recipe-card">
            <h4 class="recommended-recipe-name">${list.meals[targetedIndex].strMeal}</h4>
            <img id="recommended-recipe-image" src = ${list.meals[targetedIndex].strMealThumb}>
          </div>
        `;

        // add the recipe name and recipe image to the card
        recommendedRecipesList.appendChild(listItem);
      }
    })
    .catch((error) => { // This triggers when a promise anywhere earlier in this chain is rejected
      const display = document.getElementById("recommended-recipes");
      display.textContent = `There was an error retrieving recommended recipes: ${error.message}`;
    }
  );
} 

function recommendedRecipeClick(event) {
  const recipeName = event.currentTarget.querySelector(".recommended-recipe-name").textContent;
  fetchRecipe(`https://www.themealdb.com/api/json/v1/1/search.php?s=${recipeName}`);
}


///////////////////////

function renderRecentlyViewed() {
  const recentlyViewedArray = JSON.parse(localStorage.getItem("recentlyViewed")) || []; // if there are no previously saved data (aka a user's first time), set recentlyViewedArray to an empty array

  if (recentlyViewedArray.length === 0 ) {
    return; // don't need to update the section if there are no recently viewed recipes, or if the current recipe is already in the recently viewed list
  }

  // otherwise display the recently viewed recipes on the page
  const recentlyViewed = document.getElementById("recently-viewed-recipes-list");
  recentlyViewed.innerHTML = "";
console.log("Recently Viewed Recipes:");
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
