const meals = [
  {
    category: "Chicken",
    name: "Lemon herb chicken with warm greens",
    description: "A bright, one-pan dinner with crisp-edged potatoes, tender chicken and a little lemon to finish.",
    time: "35 min",
    servings: "Serves 2",
    level: "Easy",
    ingredients: [["Chicken thighs", "2"], ["Baby potatoes", "400 g"], ["Green beans", "150 g"], ["Lemon", "1"], ["Olive oil", "2 tbsp"], ["Fresh thyme", "4 sprigs"]],
    steps: ["Heat the oven to 220°C. Toss potatoes with olive oil, salt and pepper; roast for 15 minutes.", "Add seasoned chicken and thyme to the pan. Roast until the chicken is cooked through, about 18 minutes.", "Stir the green beans through for the final 8 minutes. Finish with lemon zest and juice."]
  },
  {
    category: "Vegetarian",
    name: "Creamy tomato and butter bean bake",
    description: "Comforting pantry ingredients, a golden top and plenty of sauce for a piece of crusty bread.",
    time: "30 min",
    servings: "Serves 3",
    level: "Easy",
    ingredients: [["Butter beans", "2 cans"], ["Cherry tomatoes", "300 g"], ["Baby spinach", "2 handfuls"], ["Garlic", "3 cloves"], ["Crème fraîche", "150 ml"], ["Parmesan", "30 g"]],
    steps: ["Warm the oven to 200°C. Soften sliced garlic in a little olive oil in an oven-safe pan.", "Add tomatoes and beans with a splash of water. Simmer until the tomatoes begin to collapse.", "Fold in spinach and crème fraîche, scatter over Parmesan, then bake until bubbling and golden."]
  },
  {
    category: "Seafood",
    name: "Crispy salmon rice bowls",
    description: "A quick bowl with flaky salmon, bright cucumber and a savoury sesame-lime dressing.",
    time: "25 min",
    servings: "Serves 2",
    level: "Easy",
    ingredients: [["Salmon fillets", "2"], ["Jasmine rice", "180 g"], ["Cucumber", "½"], ["Soy sauce", "2 tbsp"], ["Lime", "1"], ["Sesame seeds", "1 tsp"]],
    steps: ["Cook the rice according to the packet instructions. Mix soy sauce, lime juice and a little honey.", "Sear salmon skin-side down until crisp, then turn and cook until just opaque.", "Serve over rice with cucumber ribbons, dressing and sesame seeds."]
  }
];

document.querySelectorAll("[data-foodnator]").forEach((app) => {
  const category = app.querySelector("[data-category]");
  const generate = app.querySelector("[data-generate]");
  const status = app.querySelector("[data-status]");
  const title = app.querySelector("[data-title]");
  const description = app.querySelector("[data-description]");
  const recipeCategory = app.querySelector("[data-recipe-category]");
  const time = app.querySelector("[data-time]");
  const servings = app.querySelector("[data-servings]");
  const level = app.querySelector("[data-level]");
  const ingredientList = app.querySelector("[data-ingredients]");
  const stepsList = app.querySelector("[data-steps]");
  const shoppingButton = app.querySelector("[data-shopping-button]");
  const shoppingPanel = app.querySelector("[data-shopping-panel]");
  const shoppingList = app.querySelector("[data-shopping-list]");
  const emptyList = app.querySelector("[data-shopping-empty]");
  const progress = app.querySelector("[data-progress]");
  let mealIndex = 0;
  let currentMeal = meals[0];
  let busy = false;

  const progressMessage = (message, kind = "") => {
    status.textContent = message;
    status.dataset.kind = kind;
  };

  const render = (meal) => {
    currentMeal = meal;
    title.textContent = meal.name;
    description.textContent = meal.description;
    recipeCategory.textContent = meal.category;
    time.textContent = meal.time;
    servings.textContent = meal.servings;
    level.textContent = meal.level;
    ingredientList.replaceChildren(...meal.ingredients.map(([name, amount], index) => {
      const item = document.createElement("li");
      const label = document.createElement("label");
      label.className = "check-row";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = `have-${app.dataset.variant}-${index}`;
      input.value = name;
      const ingredientName = document.createElement("span");
      ingredientName.className = "ingredient-name";
      ingredientName.textContent = name;
      const ingredientAmount = document.createElement("span");
      ingredientAmount.className = "ingredient-amount";
      ingredientAmount.textContent = amount;
      label.append(input, ingredientName, ingredientAmount);
      item.append(label);
      return item;
    }));
    stepsList.replaceChildren(...meal.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
    shoppingPanel.hidden = true;
    shoppingButton.textContent = "Make my shopping list";
    if (progress) progress.style.width = "25%";
  };

  generate.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    generate.disabled = true;
    generate.textContent = "Finding a recipe…";
    progressMessage("Picking a recipe for you…");
    window.setTimeout(() => {
      const requested = category.value;
      const matches = meals.filter((meal) => !requested || meal.category === requested);
      const pool = matches.length ? matches : meals;
      currentMeal = pool[mealIndex % pool.length];
      mealIndex += 1;
      render(currentMeal);
      progressMessage(`Ready — ${currentMeal.category.toLowerCase()} recipe selected.`);
      generate.disabled = false;
      generate.textContent = app.dataset.generateLabel || "Surprise me";
      busy = false;
      title.focus?.({ preventScroll: true });
    }, 420);
  });

  category?.addEventListener("change", () => {
    const newCategory = category.value;
    progressMessage(newCategory ? `Category set to ${newCategory}. Choose again whenever you’re ready.` : "Any category selected.");
  });

  shoppingButton.addEventListener("click", () => {
    const missing = [...ingredientList.querySelectorAll("input:not(:checked)")].map((input) => {
      const row = input.closest("label");
      return `${row.querySelector(".ingredient-name").textContent} — ${row.querySelector(".ingredient-amount").textContent}`;
    });
    shoppingList.replaceChildren(...missing.map((text) => {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }));
    emptyList.hidden = missing.length > 0;
    shoppingPanel.hidden = false;
    shoppingButton.textContent = missing.length ? `Shopping list ready · ${missing.length} items` : "Everything is in your kitchen";
    progressMessage(missing.length ? `${missing.length} items added to your shopping list.` : "You’ve got everything on the list already.");
  });

  app.querySelector("[data-preview-error]")?.addEventListener("click", () => {
    progressMessage("We couldn’t load recipes just now. Your category is saved — try again.", "error");
  });

  render(currentMeal);
});
