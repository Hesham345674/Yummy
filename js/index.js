class YummyApp {
    constructor() {
        this.apiBase = 'https://www.themealdb.com/api/json/v1/1/';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
    }

    setupEventListeners() {
        const openCloseIcon = document.querySelector('.open-close-icon');
        if (openCloseIcon) {
            openCloseIcon.addEventListener('click', () => this.toggleSideNav());
        }
        const navLinks = document.querySelectorAll('.nav-tab li');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });
    }
    toggleSideNav() {
        const sideNav = document.querySelector('.side-nav-menu');
        const currentLeft = sideNav.style.left;
        
        if (currentLeft === '0px') {
            this.closeSideNav();
        } else {
            this.openSideNav();
        }
    }

openSideNav() {
    const sideNav = document.querySelector('.side-nav-menu');
    sideNav.style.left = '0px';
    
    const icon = document.querySelector('.open-close-icon');
    icon.classList.remove('fa-align-justify');
    icon.classList.add('fa-times');
}

closeSideNav() {
    const sideNav = document.querySelector('.side-nav-menu');
    sideNav.style.left = '-256.562px';
    
    const icon = document.querySelector('.open-close-icon');
    icon.classList.remove('fa-times');
    icon.classList.add('fa-align-justify');
}

    handleNavClick(event) {
        const action = event.target.textContent.trim();
        console.log('Navigation clicked:', action);
        
        switch(action) {
            case 'Search':
                this.showSearch();
                break;
            case 'Categories':
                this.showCategories();
                break;
            case 'Area':
                this.showAreas();
                break;
            case 'Ingredients':
                this.showIngredients();
                break;
            case 'Contact Us':
                this.showContact();
                break;
        }
        
        this.closeSideNav();
    }
   showSearch() {
    const rowData = document.getElementById('rowData');
    const searchContainer = document.getElementById('searchContainer');
    
    searchContainer.innerHTML = '';
    rowData.innerHTML = `
        <div class="col-12">
            <div class="search-interface bg-dark rounded-3 p-4 mb-4">
                <h2 class="text-center mb-4">Search Meals</h2>
                
                <div class="row g-4">
                    <!-- Search by Name - Left Side -->
                    <div class="col-md-6">
                        <div class="search-card h-100">
                            <div class="search-header">
                                <h4 class="text-warning"> Search by Name</h4>
                            </div>
                            <div class="search-body">
                                <input type="text" 
                                       id="searchByNameInput" 
                                       class="form-control search-input" 
                                       placeholder="Type meal name (e.g., Pizza, Pasta)"
                                       oninput="app.handleNameSearch()">
                                <div class="search-feedback mt-2">
                                    <small id="nameSearchFeedback">Type to search meals by name</small>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Search by First Letter - Right Side -->
                    <div class="col-md-6">
                        <div class="search-card h-100">
                            <div class="search-header">
                                <h4 class="text-success"> Search by Letter</h4>
                            </div>
                            <div class="search-body">
                                <input type="text" 
                                       id="searchByLetterInput" 
                                       class="form-control search-input" 
                                       placeholder="Type a letter (A-Z)"
                                       maxlength="1"
                                       oninput="app.handleLetterSearch()">
                                <div class="search-feedback mt-2">
                                    <small id="letterSearchFeedback">Type a letter to search</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Search Results Section -->
            <div id="searchResults" class="search-results-section">
                <div class="text-center text-muted py-5">
                    <h4>Search Results</h4>
                    <p>Start typing in either search box to see results here</p>
                </div>
            </div>
        </div>
    `;

    
    this.nameSearchTimeout = null;
    this.letterSearchTimeout = null;
}
handleNameSearch() {
    const searchInput = document.getElementById('searchByNameInput');
    const searchTerm = searchInput.value.trim();
    const feedback = document.getElementById('nameSearchFeedback');
    
    document.getElementById('searchByLetterInput').value = '';
    document.getElementById('letterSearchFeedback').textContent = 'Type a letter to search';
    document.getElementById('letterSearchFeedback').className = 'text-muted';
    
    if (searchTerm.length === 0) {
        feedback.textContent = 'Type to search meals by name';
        feedback.className = 'text-muted';
        this.displayEmptySearchState();
        return;
    }

    if (searchTerm.length < 2) {
        feedback.textContent = 'Type at least 2 characters...';
        feedback.className = 'text-warning';
        return;
    }

    feedback.textContent = `Searching for "${searchTerm}"...`;
    feedback.className = 'text-info';
    
    clearTimeout(this.nameSearchTimeout);
    this.nameSearchTimeout = setTimeout(() => {

        this.searchByName(searchTerm);
    }, 500);
}

handleLetterSearch() {
    const searchInput = document.getElementById('searchByLetterInput');
    let letter = searchInput.value.trim().toUpperCase();
    const feedback = document.getElementById('letterSearchFeedback');
    
    document.getElementById('searchByNameInput').value = '';
    document.getElementById('nameSearchFeedback').textContent = 'Type to search meals by name';
    document.getElementById('nameSearchFeedback').className = 'text-muted';
    
    if (letter.length === 0) {
        feedback.textContent = 'Type a letter to search';
        feedback.className = 'text-muted';
        this.displayEmptySearchState();
        return;
    }

    if (letter.length > 1) {
        letter = letter.charAt(0);
        searchInput.value = letter;
    }

    if (!letter.match(/[A-Z]/)) {
        feedback.textContent = 'Please enter a valid letter (A-Z)';
        feedback.className = 'text-danger';
        return;
    }

    feedback.textContent = `Searching for meals starting with "${letter}"...`;
    feedback.className = 'text-info';
    
    clearTimeout(this.letterSearchTimeout);
    this.letterSearchTimeout = setTimeout(() => {
        this.searchByFirstLetter(letter);
    }, 300);
}

displayEmptySearchState() {
    const searchResults = document.getElementById('searchResults');
    searchResults.innerHTML = `
        <div class="text-center text-muted py-5">
            <h4>Search Results</h4>
            <p>Start typing in either search box to see results here</p>
        </div>
    `;
}
async searchByName(searchTerm) {
    try {
        this.showInnerLoading();
        const response = await fetch(`${this.apiBase}search.php?s=${searchTerm}`);
        const data = await response.json();
        
        const feedback = document.getElementById('nameSearchFeedback');
        if (data.meals) {
            feedback.textContent = `Found ${data.meals.length} meals for "${searchTerm}"`;
            feedback.className = 'text-success';
            this.displaySearchResults(data.meals, `Search Results for "${searchTerm}"`);
        } else {
            feedback.textContent = `No meals found for "${searchTerm}"`;
            feedback.className = 'text-warning';
            this.displaySearchResults([], `No meals found for "${searchTerm}"`);
        }
        this.hideInnerLoading();
    } catch (error) {
        console.error('Error searching by name:', error);
        const feedback = document.getElementById('nameSearchFeedback');
        feedback.textContent = `Error searching for "${searchTerm}"`;
        feedback.className = 'text-danger';
        this.displaySearchResults([], `Error searching for "${searchTerm}"`);
        this.hideInnerLoading();
    }
}

async searchByFirstLetter(letter) {
    try {
        this.showInnerLoading();
        const response = await fetch(`${this.apiBase}search.php?f=${letter}`);
        const data = await response.json();
        
        const feedback = document.getElementById('letterSearchFeedback');
        if (data.meals) {
            feedback.textContent = `Found ${data.meals.length} meals starting with "${letter}"`;
            feedback.className = 'text-success';
            this.displaySearchResults(data.meals, `Meals starting with "${letter}"`);
        } else {
            feedback.textContent = `No meals found starting with "${letter}"`;
            feedback.className = 'text-warning';
            this.displaySearchResults([], `No meals found starting with "${letter}"`);
        }
        this.hideInnerLoading();
    } catch (error) {
        console.error('Error searching by letter:', error);
        const feedback = document.getElementById('letterSearchFeedback');
        feedback.textContent = `Error searching for letter "${letter}"`;
        feedback.className = 'text-danger';
        this.displaySearchResults([], `Error searching for letter "${letter}"`);
        this.hideInnerLoading();
    }
}

displaySearchResults(meals, title) {
    const searchResults = document.getElementById('searchResults');
    
    if (!meals || meals.length === 0) {
        searchResults.innerHTML = `
            <div class="text-center py-5">
                <h4>${title}</h4>
                <p class="text-muted">No meals found. Try a different search term.</p>
            </div>
        `;
        return;
    }

    searchResults.innerHTML = `
        <div class="mb-4">
            <h4>${title} <span class="badge bg-primary">${meals.length}</span></h4>
        </div>
        <div class="row g-4">
            ${meals.map(meal => `
                <div class="col-md-3">
                    <div class="meal position-relative overflow-hidden rounded-2 cursor-pointer" data-meal-id="${meal.idMeal}">
                        <img class="w-100" src="${meal.strMealThumb}" alt="${meal.strMeal}">
                        <div class="meal-layer position-absolute d-flex align-items-center text-black p-2">
                            <h5 class="text-center">${meal.strMeal}</h5>
                        </div>
                    </div>
                    <h6 class="mt-2 text-center">${meal.strMeal}</h6>
                </div>
            `).join('')}
        </div>
    `;

    document.querySelectorAll('#searchResults .meal').forEach((mealElement) => {
        mealElement.addEventListener('click', () => {
            const mealId = mealElement.getAttribute('data-meal-id');
            this.showMealDetails(mealId);
        });
    });
}

    showCategories() {
        console.log('Show categories functionality');
        this.getCategories();
    }

    showAreas() {
    const rowData = document.getElementById('rowData');
    const searchContainer = document.getElementById('searchContainer');
    
    searchContainer.innerHTML = '';
    rowData.innerHTML = '';
    
    this.showInnerLoading();
    
    this.getAreasForDisplay();
}

async getAreasForDisplay() {
    try {
        const response = await fetch(`${this.apiBase}list.php?a=list`);
        const data = await response.json();
        this.displayAreasBeautiful(data.meals);
        this.hideInnerLoading();
    } catch (error) {
        console.error('Error loading areas:', error);
        this.hideInnerLoading();
    }
}

displayAreasBeautiful(areas) {
    const rowData = document.getElementById('rowData');
    
    if (!areas || areas.length === 0) {
        rowData.innerHTML = '<div class="col-12 text-center"><h3>No areas found</h3></div>';
        return;
    }

    rowData.innerHTML = areas.map(area => `
        <div class="col-md-3 mb-4">
            <div class="area-card position-relative overflow-hidden rounded-2 cursor-pointer text-center p-4"
                 onclick="app.searchByArea('${area.strArea}')">
                <i class="fa-solid fa-flag fa-4x mb-3 text-warning"></i>
                <h3 class="text-white">${area.strArea}</h3>
                <div class="area-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                    <div class="text-center text-black p-3">
                        <h4>${area.strArea}</h4>
                        <p class="mb-0">Explore ${area.strArea} cuisine</p>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

showIngredients() {
    const rowData = document.getElementById('rowData');
    const searchContainer = document.getElementById('searchContainer');
    
    searchContainer.innerHTML = '';
    rowData.innerHTML = '';
    
    this.showInnerLoading();
    
    this.getIngredientsForDisplay();
}
async getIngredientsForDisplay() {
    try {
        const response = await fetch(`${this.apiBase}list.php?i=list`);
        const data = await response.json();
        this.displayIngredientsBeautiful(data.meals.slice(0, 20));
        this.hideInnerLoading();
    } catch (error) {
        console.error('Error loading ingredients:', error);
        this.hideInnerLoading();
    }
}

displayIngredientsBeautiful(ingredients) {
    const rowData = document.getElementById('rowData');
    
    if (!ingredients || ingredients.length === 0) {
        rowData.innerHTML = '<div class="col-12 text-center"><h3>No ingredients found</h3></div>';
        return;
    }

    rowData.innerHTML = ingredients.map(ingredient => `
        <div class="col-md-3">
            <div onclick="app.searchByIngredient('${ingredient.strIngredient}')" class="rounded-2 text-center cursor-pointer">
                <i class="fa-solid fa-drumstick-bite fa-4x"></i>
                <h3 class="text-white">${ingredient.strIngredient}</h3>
                <p class="text-white">${ingredient.strDescription ? ingredient.strDescription.split(" ").slice(0,20).join(" ")  : 'No description available'}</p>
            </div>
        </div>
    `).join('');
}
showContact() {
    const rowData = document.getElementById('rowData');
    const searchContainer = document.getElementById('searchContainer');
    
    searchContainer.innerHTML = '';
    rowData.innerHTML = `
        <div class="contact min-vh-100 d-flex justify-content-center align-items-center">
            <div class="container w-75 text-center">
                <div class="row g-4">
                    <div class="col-md-6">
                        <input id="nameInput" type="text" class="form-control" placeholder="Enter Your Name">
                        <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Special characters and numbers not allowed
                        </div>
                    </div>
                    <div class="col-md-6">
                        <input id="emailInput" type="email" class="form-control" placeholder="Enter Your Email">
                        <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Email not valid *exemple@yyy.zzz
                        </div>
                    </div>
                    <div class="col-md-6">
                        <input id="phoneInput" type="text" class="form-control" placeholder="Enter Your Phone">
                        <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Enter valid Phone Number
                        </div>
                    </div>
                    <div class="col-md-6">
                        <input id="ageInput" type="number" class="form-control" placeholder="Enter Your Age">
                        <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Enter valid age
                        </div>
                    </div>
                    <div class="col-md-6">
                        <input id="passwordInput" type="password" class="form-control" placeholder="Enter Your Password">
                        <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Enter valid password *Minimum eight characters, at least one letter and one number:*
                        </div>
                    </div>
                    <div class="col-md-6">
                        <input id="repasswordInput" type="password" class="form-control" placeholder="Repassword">
                        <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">
                            Enter valid repassword 
                        </div>
                    </div>
                </div>
                <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
            </div>
        </div>
    `;
    
    this.setupContactValidation();
}
setupContactValidation() {
    this.submitBtn = document.getElementById("submitBtn");
    
    this.nameInputTouched = false;
    this.emailInputTouched = false;
    this.phoneInputTouched = false;
    this.ageInputTouched = false;
    this.passwordInputTouched = false;
    this.repasswordInputTouched = false;

    const inputs = [
        { id: 'nameInput', prop: 'nameInputTouched' },
        { id: 'emailInput', prop: 'emailInputTouched' },
        { id: 'phoneInput', prop: 'phoneInputTouched' },
        { id: 'ageInput', prop: 'ageInputTouched' },
        { id: 'passwordInput', prop: 'passwordInputTouched' },
        { id: 'repasswordInput', prop: 'repasswordInputTouched' }
    ];

    inputs.forEach(input => {
        document.getElementById(input.id).addEventListener('focus', () => {
            this[input.prop] = true;
        });
        document.getElementById(input.id).addEventListener('input', () => {
            this.inputsValidation();
        });
    });
}
inputsValidation() {
    if (this.nameInputTouched) {
        if (this.nameValidation()) {
            document.getElementById("nameAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("nameAlert").classList.replace("d-none", "d-block");
        }
    }
    
    if (this.emailInputTouched) {
        if (this.emailValidation()) {
            document.getElementById("emailAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("emailAlert").classList.replace("d-none", "d-block");
        }
    }

    if (this.phoneInputTouched) {
        if (this.phoneValidation()) {
            document.getElementById("phoneAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("phoneAlert").classList.replace("d-none", "d-block");
        }
    }

    if (this.ageInputTouched) {
        if (this.ageValidation()) {
            document.getElementById("ageAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("ageAlert").classList.replace("d-none", "d-block");
        }
    }

    if (this.passwordInputTouched) {
        if (this.passwordValidation()) {
            document.getElementById("passwordAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("passwordAlert").classList.replace("d-none", "d-block");
        }
    }
    
    if (this.repasswordInputTouched) {
        if (this.repasswordValidation()) {
            document.getElementById("repasswordAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("repasswordAlert").classList.replace("d-none", "d-block");
        }
    }

    if (this.nameValidation() &&
        this.emailValidation() &&
        this.phoneValidation() &&
        this.ageValidation() &&
        this.passwordValidation() &&
        this.repasswordValidation()) {
        this.submitBtn.removeAttribute("disabled");
    } else {
        this.submitBtn.setAttribute("disabled", true);
    }
}

nameValidation() {
    return (/^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value));
}

emailValidation() {
    return (/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(document.getElementById("emailInput").value));
}

phoneValidation() {
    return (/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(document.getElementById("phoneInput").value));
}

ageValidation() {
    return (/^(0?[1-9]|[1-9][0-9]|[1][1-9][1-9]|200)$/.test(document.getElementById("ageInput").value));
}

passwordValidation() {
    return (/^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(document.getElementById("passwordInput").value));
}

repasswordValidation() {
    return document.getElementById("repasswordInput").value == document.getElementById("passwordInput").value;
}


    async loadInitialData() {
        try {
            this.showLoading();
            const meals = [];
            const response = await fetch(`${this.apiBase}search.php?s=`);
            const data = await response.json();
            this.displayMeals(data.meals.slice(0, 25));
            this.hideLoading();
        } catch (error) {
            console.error('Error loading meals:', error);
            this.hideLoading();
        }
    }

    displayMeals(meals) {
        const rowData = document.getElementById('rowData');
        
        if (!meals || meals.length === 0) {
            rowData.innerHTML = '<div class="col-12 text-center"><h3>No meals found</h3></div>';
            return;
        }

        rowData.innerHTML = meals.map(meal => `
            <div class="col-md-3 mb-4">
                <div class="meal position-relative overflow-hidden rounded-2 cursor-pointer" data-meal-id="${meal.idMeal}">
                    <img class="w-100" src="${meal.strMealThumb}" alt="${meal.strMeal}">
                    <div class="meal-layer position-absolute d-flex align-items-center text-black p-2">
                        <h3>${meal.strMeal}</h3>
                    </div>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.meal').forEach((mealElement) => {
            mealElement.addEventListener('click', () => {
                const mealId = mealElement.getAttribute('data-meal-id');
                this.showMealDetails(mealId);
            });
        });
    }

    async showMealDetails(mealId) {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}lookup.php?i=${mealId}`);
            const data = await response.json();
            const meal = data.meals[0];
            this.displayMealDetails(meal);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error loading meal details:', error);
            this.hideInnerLoading();
        }
    }

    displayMealDetails(meal) {
        const rowData = document.getElementById('rowData');
        
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim()) {
                ingredients.push(`${measure} ${ingredient}`);
            }
        }

        rowData.innerHTML = `
            <div class="col-md-4">
                <img class="w-100 rounded-3" src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <h2>${meal.strMeal}</h2>
            </div>
            <div class="col-md-8">
                <h2>Instructions</h2>
                <p>${meal.strInstructions}</p>
                <h3><span class="fw-bolder">Area : </span>${meal.strArea}</h3>
                <h3><span class="fw-bolder">Category : </span>${meal.strCategory}</h3>
                <h3>Recipes :</h3>
                <ul class="list-unstyled d-flex g-3 flex-wrap">
                    ${ingredients.map(ing => `<li class="alert alert-info m-2 p-1">${ing}</li>`).join('')}
                </ul>
                <h3>Tags :</h3>
                <ul class="list-unstyled d-flex g-3 flex-wrap">
                    ${meal.strTags ? meal.strTags.split(',').map(tag => `<li class="alert alert-warning m-2 p-1">${tag}</li>`).join('') : ''}
                </ul>
                ${meal.strSource ? `<a target="_blank" href="${meal.strSource}" class="btn btn-success">Source</a>` : ''}
                ${meal.strYoutube ? `<a target="_blank" href="${meal.strYoutube}" class="btn btn-danger">Youtube</a>` : ''}
            </div>
        `;
    }

   showCategories() {
    const rowData = document.getElementById('rowData');
    const searchContainer = document.getElementById('searchContainer');
    
    searchContainer.innerHTML = '';
    rowData.innerHTML = '';
    
    this.showInnerLoading();
    
    this.getCategoriesForDisplay();
}
async getCategoriesForDisplay() {
    try {
        const response = await fetch(`${this.apiBase}categories.php`);
        const data = await response.json();
        this.displayCategoriesBeautiful(data.categories);
        this.hideInnerLoading();
    } catch (error) {
        console.error('Error loading categories:', error);
        this.hideInnerLoading();
    }
}

displayCategoriesBeautiful(categories) {
    const rowData = document.getElementById('rowData');
    
    if (!categories || categories.length === 0) {
        rowData.innerHTML = '<div class="col-12 text-center"><h3>No categories found</h3></div>';
        return;
    }

    rowData.innerHTML = categories.map(category => `
        <div class="col-md-3 mb-4">
            <div class="meal position-relative overflow-hidden rounded-2 cursor-pointer" 
                 onclick="app.searchByCategory('${category.strCategory}')">
                <img class="w-100" src="${category.strCategoryThumb}" alt="${category.strCategory}">
                <div class="meal-layer position-absolute text-center text-black p-2">
                    <h3>${category.strCategory}</h3>
                    <p>${category.strCategoryDescription.split(' ').slice(0, 20).join(' ')}...</p>
                </div>
            </div>
        </div>
    `).join('');
}

    async searchByCategory(category) {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}filter.php?c=${category}`);
            const data = await response.json();
            this.displayMeals(data.meals || []);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error searching by category:', error);
            this.hideInnerLoading();
        }
    }

    async getAreas() {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}list.php?a=list`);
            const data = await response.json();
            this.displayAreas(data.meals);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error loading areas:', error);
            this.hideInnerLoading();
        }
    }

displayAreasBeautiful(areas) {
    const rowData = document.getElementById('rowData');
    
    if (!areas || areas.length === 0) {
        rowData.innerHTML = '<div class="col-12 text-center"><h3>No areas found</h3></div>';
        return;
    }

    rowData.innerHTML = areas.map(area => `
        <div class="col-md-3 mb-4">
            <div class="text-center cursor-pointer p-4 "
                 onclick="app.searchByArea('${area.strArea}')">
                <i class="fa-solid fa-house-laptop fa-4x mb-3 text-white"></i>
                <h3 class="text-white">${area.strArea}</h3>
            </div>
        </div>
    `).join('');
}

    async searchByArea(area) {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}filter.php?a=${area}`);
            const data = await response.json();
            this.displayMeals(data.meals || []);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error searching by area:', error);
            this.hideInnerLoading();
        }
    }

    async getIngredients() {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}list.php?i=list`);
            const data = await response.json();
            this.displayIngredients(data.meals);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error loading ingredients:', error);
            this.hideInnerLoading();
        }
    }

    displayIngredients(ingredients) {
        const rowData = document.getElementById('rowData');
        const limitedIngredients = ingredients.slice(0, 20);
        rowData.innerHTML = limitedIngredients.map(ing => `
            <div class="col-md-3 mb-3">
                <div class="card text-center p-3 bg-dark text-white">
                    <h5>${ing.strIngredient}</h5>
                    <button class="btn btn-sm btn-primary mt-2" onclick="app.searchByIngredient('${ing.strIngredient}')">View Meals</button>
                </div>
            </div>
        `).join('');
    }

    async searchByIngredient(ingredient) {
        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}filter.php?i=${ingredient}`);
            const data = await response.json();
            this.displayMeals(data.meals || []);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error searching by ingredient:', error);
            this.hideInnerLoading();
        }
    }

    async searchMeals() {
        const searchInput = document.getElementById('searchInput');
        const searchTerm = searchInput.value.trim();
        
        if (!searchTerm) return;

        try {
            this.showInnerLoading();
            const response = await fetch(`${this.apiBase}search.php?s=${searchTerm}`);
            const data = await response.json();
            this.displayMeals(data.meals);
            this.hideInnerLoading();
        } catch (error) {
            console.error('Error searching meals:', error);
            this.hideInnerLoading();
        }
    }





    showLoading() {
        document.querySelector('.loading-screen').style.display = 'flex';
    }

    hideLoading() {
        document.querySelector('.loading-screen').style.display = 'none';
    }

    showInnerLoading() {
        document.querySelector('.inner-loading-screen').style.display = 'flex';
    }

    hideInnerLoading() {
        document.querySelector('.inner-loading-screen').style.display = 'none';
    }
}

const app = new YummyApp();