// 1. DATABÁZE RECEPTŮ (Můžeš libovolně rozšiřovat)
// Suroviny piš malými písmeny bez diakritiky pro snazší porovnávání
const recipeDatabase = [
    {
        id: 1,
        name: "Klasické Palačinky",
        ingredients: ["mouka", "mleko", "vejce"],
        instructions: "Smíchej 250g mouky, 500ml mléka a 2 vejce. Rozšlehej do hladka a smaž na pánvi z obou stran."
    },
    {
        id: 2,
        name: "Míchaná vajíčka",
        ingredients: ["vejce", "maslo", "cibule"],
        instructions: "Na másle zpěň nadrobno nakrájenou cibuli. Přidej vajíčka, osol, opepři a míchej do požadované hustoty."
    },
    {
        id: 3,
        name: "Rychlé těstoviny s rajčaty",
        ingredients: ["testoviny", "rajcata", "cesnek", "olej"],
        instructions: "Uvař těstoviny. Na oleji opeč česnek, přidej rajčata, osol a povař. Smíchej s těstovinami."
    },
    {
        id: 4,
        name: "Omeleta se sýrem",
        ingredients: ["vejce", "syr", "maslo"],
        instructions: "Rozšlehej vejce. Rozpusť máslo na pánvi, vlij vejce, posyp sýrem a nech ztuhnout."
    }
];

// 2. POMOCNÁ FUNKCE PRO ODSTRANĚNÍ DIAKRITIKY
function normalizeText(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// 3. NAČTENÍ OBLÍBENÝCH Z LOCALSTORAGE PŘI SPUŠTĚNÍ
let savedRecipeIds = JSON.parse(localStorage.getItem("savedRecipes")) || [];

// 4. ELEMENTY Z HTML
const ingredientsInput = document.getElementById("ingredients-input");
const searchBtn = document.getElementById("search-btn");
const recipesOutput = document.getElementById("recipes-output");
const savedRecipesOutput = document.getElementById("saved-recipes-output");
const shoppingInput = document.getElementById("shopping-input");
const shoppingBtn = document.getElementById("shopping-btn");
const shoppingListOutput = document.getElementById("shopping-list-output");

// Spustit vykreslení uložených receptů hned na začátku
renderSavedRecipes();

// 5. FUNKCE: VYHLEDÁVÁNÍ RECEPTŮ PODLE SUROVIN
searchBtn.addEventListener("click", () => {
    const rawInput = ingredientsInput.value;
    if (!rawInput) return;

    // Rozdělení vstupu podle čárky a vyčištění textu
    const userIngredients = rawInput.split(",").map(ing => normalizeText(ing)).filter(ing => ing !== "");
    
    recipesOutput.innerHTML = ""; // Vyčistit staré výsledky

    let foundRecipes = [];

    // Prohledání databáze
    recipeDatabase.forEach(recipe => {
        // Spočítáme, kolik surovin z receptu uživatel má
        let matchCount = 0;
        recipe.ingredients.forEach(ing => {
            if (userIngredients.includes(normalizeText(ing))) {
                matchCount++;
            }
        });

        // Pokud máme alespoň jednu shodu, recept stojí za zvážení
        if (matchCount > 0) {
            foundRecipes.push({
                ...recipe,
                matchCount: matchCount,
                isSaved: savedRecipeIds.includes(recipe.id) // Zjistíme, zda je už uložený
            });
        }
    });

    // Seřazení výsledků: 
    // 1. Priorita: Je recept v uložených?
    // 2. Priorita: Kolik surovin se shoduje?
    foundRecipes.sort((a, b) => {
        if (a.isSaved && !b.isSaved) return -1;
        if (!a.isSaved && b.isSaved) return 1;
        return b.matchCount - a.matchCount;
    });

    // Vykreslení výsledků
    if (foundRecipes.length === 0) {
        recipesOutput.innerHTML = "<p class='empty-message'>Omlouvám se, pro tyto suroviny jsem nenašel žádný recept.</p>";
    } else {
        foundRecipes.forEach(recipe => {
            const recipeDiv = document.createElement("div");
            recipeDiv.className = "recipe-box";
            
            // Pokud je recept už uložený, dáme mu visačku
            const badgeHtml = recipe.isSaved ? `<span class="badge">? Tvůj oblíbený recept</span><br>` : '';

            recipeDiv.innerHTML = `
                ${badgeHtml}
                <h3>${recipe.name}</h3>
                <p><strong>Potřebné suroviny:</strong> ${recipe.ingredients.join(", ")}</p>
                <p><strong>Postup:</strong> ${recipe.instructions}</p>
                <button class="save-btn" onclick="saveRecipe(${recipe.id})">? Uložit recept</button>
            `;
            recipesOutput.appendChild(recipeDiv);
        });
    }
});

// 6. FUNKCE: ULOŽENÍ RECEPTU DO OBLÍBENÝCH
window.saveRecipe = function(id) {
    if (!savedRecipeIds.includes(id)) {
        savedRecipeIds.push(id);
        localStorage.setItem("savedRecipes", JSON.stringify(savedRecipeIds));
        renderSavedRecipes();
        alert("Recept byl uložen do tvých oblíbených!");
    } else {
        alert("Tento recept už v oblíbených máš.");
    }
}

// 7. FUNKCE: ODSTRANĚNÍ RECEPTU Z OBLÍBENÝCH
window.deleteRecipe = function(id) {
    savedRecipeIds = savedRecipeIds.filter(favId => favId !== id);
    localStorage.setItem("savedRecipes", JSON.stringify(savedRecipeIds));
    renderSavedRecipes();
}

// 8. FUNKCE: VYKRESLENÍ OBLÍBENÝCH RECEPTŮ
function renderSavedRecipes() {
    savedRecipesOutput.innerHTML = "";
    
    if (savedRecipeIds.length === 0) {
        savedRecipesOutput.innerHTML = "<p class='empty-message'>Zatím nemáš uložené žádné recepty.</p>";
        return;
    }

    savedRecipeIds.forEach(id => {
        const recipe = recipeDatabase.find(r => r.id === id);
        if (recipe) {
            const recipeDiv = document.createElement("div");
            recipeDiv.className = "recipe-box";
            recipeDiv.innerHTML = `
                <h3>${recipe.name}</h3>
                <p><strong>Suroviny:</strong> ${recipe.ingredients.join(", ")}</p>
                <p><strong>Postup:</strong> ${recipe.instructions}</p>
                <button class="delete-btn" onclick="deleteRecipe(${recipe.id})"> Odstranit</button>
            `;
            savedRecipesOutput.appendChild(recipeDiv);
        }
    });
}

// 9. FUNKCE: NÁKUPNÍ LÍSTEK (Obrácené vyhledávání)
shoppingBtn.addEventListener("click", () => {
    const dishName = normalizeText(shoppingInput.value);
    if (!dishName) return;

    shoppingListOutput.innerHTML = "";

    // Najít jídlo v databázi (stačí částečná shoda názvu)
    const foundDish = recipeDatabase.find(recipe => normalizeText(recipe.name).includes(dishName));

    if (!foundDish) {
        shoppingListOutput.innerHTML = "<p class='empty-message'>Omlouvám se, toto jídlo v databázi nemám. Zkus 'Palacinky' nebo 'Omeleta'.</p>";
    } else {
        const title = document.createElement("h3");
        title.innerText = `Nákupní lístek pro: ${foundDish.name}`;
        title.style.marginBottom = "15px";
        shoppingListOutput.appendChild(title);

        // Vytvořit zaškrtávací seznam surovin
        foundDish.ingredients.forEach(ingredient => {
            const itemDiv = document.createElement("div");
            itemDiv.className = "shopping-item";
            itemDiv.innerHTML = `
                <input type="checkbox">
                <span>${ingredient}</span>
            `;
            shoppingListOutput.appendChild(itemDiv);
        });
    }
});// JavaScript Document
