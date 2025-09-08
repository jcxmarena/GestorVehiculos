import { getCookie } from './util.js';

const MODEL = Symbol('RentalManagerModel');
const VIEW = Symbol('RentalManagerView');
const LOAD_MANAGER_OBJECTS = Symbol('Load Manager Objects');
const USER = Symbol('USER');
const AUTH = Symbol('AUTH');

class RentalManagerController {
    constructor(modelRentalManager, viewRentalManager, auth) {
        this[MODEL] = modelRentalManager;
        this[VIEW] = viewRentalManager;
        this[USER] = null;
        this[AUTH] = auth;

        this.onInit();
        this[VIEW].bindInit(this.handleInit);
        this.onLoad();
        
    }

    onInit = () => {
        this[VIEW].init();

        // Cargar categorías desde el modelo
        let categories = this.onSaveCategories();
        let locations = this.onSaveLocations();

        // Mostrar categorías y localizaciones en el menú y en la página principal
        this[VIEW].showCategoriesInMenu(categories);
        this[VIEW].showCategoriesMain(categories);
        this[VIEW].showLocationsInMenu(locations);

        // Cargar vehículos desde el modelo
        let vehicles = this.onSaveVehicles();

        // Mostrar vehículos aleatorios
        this[VIEW].showRandomVehicles(vehicles);

        // Mapa de localizaciones
        this[VIEW].showLocationsMap(locations);

        // Enlazar eventos
        this[VIEW].bindCategoriesList(this.handleVehiclesCategoryList);
        this[VIEW].bindCategoriesListInMenu(this.handleVehiclesCategoryList);
        this[VIEW].bindRandomVehicles(this.handleVehiclesList);
        this[VIEW].bindLocationsList(this.handleLocationsList);
        this[VIEW].bindCloseWindows(this.handleCloseWindows);
        
    };

    handleInit = () => {
        this.onInit();
    };

    handleCloseWindows = () => {
        this[VIEW].closeWindows();
    };

    //Manejador para mostrar los vehículos de una categoría
    handleVehiclesCategoryList = (title) => {
        let categories = this.onSaveCategories();

        //Busca la categoría seleccionada y la muestra, añadiéndole la funcionalidad
        const category = categories.find(n => n.name === title);
        this[VIEW].listVehiclesInCategory(this[MODEL].getVehiclesInCategory(category), category.name);
        this[VIEW].bindVehiclesListCategory(this.handleVehiclesList);

    };

    //Manejador para mostrar los vehículos de una localización
    handleLocationsList = (title) => {
        let locations = this.onSaveLocations();

        //Busca la localización seleccionada y la muestra, añadiéndole la funcionalidad
        const location = locations.find(l => l.name === title);
        this[VIEW].listVehiclesInLocation(this[MODEL].getVehiclesInLocation(location), location);
        this[VIEW].bindVehiclesListLocation(this.handleVehiclesList);
    };

    //Manejador para mostrar la información de un vehículo
    handleVehiclesList = (license) => {
        let vehicles = this.onSaveVehicles();

        //Busco el objeto vehículo seleccionado
        const vehicle = vehicles.find(v => v.license === license.type);

        //Muestro la información del vehículo
        this[VIEW].showVehicleData(vehicles, license, this[MODEL].getCategoriesFromVehicle(vehicle),
            this[MODEL].getLocationFromVehicle(vehicle));

        //Da funcionalidad a los enlaces de las categorías y localizaciones
        this[VIEW].bindCategoriesOfVehicle(this.handleVehiclesCategoryList);
        this[VIEW].bindLocationOfVehicle(this.handleLocationsList);

        //Da funcionalidad al botón de más información
        this[VIEW].bindShowVehicleInNewWindow(this.handleShowVehicleInNewWindow);

        //Da funcionalidad al botón de añadir a favoritos
        this[VIEW].bindAddFavoriteVehicle(this.handleAddFavoriteVehicle);
    }

    //Manejador para mostrar un vehículo en una nueva ventana
    handleShowVehicleInNewWindow = (license) => {
        let vehicles = this.onSaveVehicles();
        const vehicle = vehicles.find(v => v.license === license);
        try {
            this[VIEW].showVehicleInNewWindow(vehicle, "");
        } catch (error) {
            this[VIEW].showVehicleInNewWindow(null, 'No existe este producto en la página.');
        }
    };

    handleAdministrationMenu = (option) => {
        let categories = this.onSaveCategories();
        let locations = this.onSaveLocations();
        let vehicles = this.onSaveVehicles();
        switch (option) {
            case 'addVehicle':
                this[VIEW].showAddVehicleForm(categories, locations);
                this[VIEW].bindAddVehicle(this.handleAddVehicle);
                break;
            case 'removeVehicle':
                this[VIEW].showRemoveVehicleForm(vehicles);
                this[VIEW].bindRemoveVehicle(this.handleRemoveVehicle);
                break;
            case 'addLocation':
                this[VIEW].showAddLocationForm();
                this[VIEW].bindAddLocation(this.handleAddLocation);
                break;
            case 'removeLocation':
                this[VIEW].showRemoveLocationForm(locations);
                this[VIEW].bindRemoveLocation(this.handleRemoveLocation);
                break;
            case 'addCategory':
                this[VIEW].showAddCategoryForm();
                this[VIEW].bindAddCategory(this.handleAddCategory);
                break;
            case 'removeCategory':
                this[VIEW].showRemoveCategoryForm(categories);
                this[VIEW].bindRemoveCategory(this.handleRemoveCategory);
                break;
            case 'assignCategory':
                this[VIEW].showAssignCategoryForm(vehicles, categories);
                this[VIEW].bindAssignCategory(this.handleAssignCategory);
                break;
            case 'backup':
                this[VIEW].showBackup();
                this[VIEW].bindBackup(this.handleBackup.bind(this));
                break;
            default:
                break;
        }
    }

    handleAddVehicle = (license, brand, model, price, location, description, image, categories, type, extra) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;
            let vehicle;
            let locationsList = this.onSaveLocations();
            let categoriesList = this.onSaveCategories();
            let selectedLocation = locationsList.find(l => l.name === location);
            let selectedCategories = [];
            for (const category of categories) {
                selectedCategories.push(categoriesList.find(c => c.name === category));
            }

            try {
                switch (type) {
                    case 'Car':
                        vehicle = this[MODEL].createCar(license, brand, model, price, extra);
                        vehicle.description = description ? description : '';
                        vehicle.image = image ? image : '';
                        break;
                    case 'Bike':
                        vehicle = this[MODEL].createBike(license, brand, model, price, extra);
                        vehicle.description = description ? description : '';
                        vehicle.image = image ? image : '';
                        break;
                    case 'Van':
                        vehicle = this[MODEL].createVan(license, brand, model, price, extra);
                        vehicle.description = description ? description : '';
                        vehicle.image = image ? image : '';
                        break;
                }
                this[MODEL].addVehicle(vehicle);
                this[MODEL].assignLocationToVehicle(vehicle, selectedLocation);
                this[MODEL].assignCategoryToVehicle(vehicle, ...selectedCategories);
                done = true;
            } catch (err) {
                done = false;
                error = err.message;
            }

            if (done) {
                alert('Vehículo añadido correctamente.');
            } else {
                alert('Error al añadir el vehículo: ' + error);
            }
        }
    }

    handleRemoveVehicle = (license) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;

            let vehicles = this.onSaveVehicles();

            try {
                //Busco el vehículo seleccionado
                let vehicle = vehicles.find(v => v.license === license);
                if (vehicle) {
                    // Eliminar el vehículo, el método removeVehicle incluye la designación 
                    // del vehículo en la localización y categorías
                    this[MODEL].removeVehicle(vehicle);
                    done = true;
                } else {
                    throw new Error('El vehículo no existe en el sistema.');
                }
            } catch (err) {
                done = false;
                error = err.message;
            }


            if (done) {
                alert('Vehículo eliminado correctamente.');
            } else {
                alert('Error al eliminar el vehículo: ' + error);
            }
        }
    }

    handleAddLocation = (name, address, latitude, longitude) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;
            try {
                let location = this[MODEL].createLocation(name, address);
                let coordinate = this[MODEL].createCoordinate(latitude, longitude);
                location.location = coordinate;
                this[MODEL].addLocation(location);

                //Actualizamos el menú de localizaciones
                let locations = this.onSaveLocations();
                this[VIEW].showLocationsInMenu(locations);
                this[VIEW].bindLocationsList(this.handleLocationsList);

                done = true;
            } catch (err) {
                done = false;
                error = err.message;
            }

            if (done) {
                alert('Localización añadida correctamente.');
            } else {
                alert('Error al añadir la localización: ' + error);
            }
        }
    }

    //Manejador para borrar localización
    handleRemoveLocation = (name) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;

            let locations = this.onSaveLocations();

            try {
                //Busco el vehículo seleccionado
                let location = locations.find(v => v.name === name);
                if (location) {
                    //Elimino la localización
                    this[MODEL].removeLocation(location);

                    //Actualizamos el menú de localizaciones
                    locations = this.onSaveLocations();
                    this[VIEW].showLocationsInMenu(locations);
                    this[VIEW].bindLocationsList(this.handleLocationsList);

                    done = true;
                } else {
                    throw new Error('La localización no existe en el sistema.');
                }
            } catch (err) {
                done = false;
                error = err.message;
            }


            if (done) {
                alert('Localización eliminada correctamente.');
            } else {
                alert('Error al eliminar la localización: ' + error);
            }
        }
    }

    handleAddCategory = (name, description) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;
            try {
                let category = this[MODEL].createCategory(name);
                category.description = description ? description : '';
                this[MODEL].addCategory(category);

                //Actualizamos el menú de categorías
                let categories = this.onSaveCategories();
                this[VIEW].showCategoriesInMenu(categories);
                this[VIEW].bindCategoriesListInMenu(this.handleVehiclesCategoryList);

                done = true;
            } catch (err) {
                done = false;
                error = err.message;
            }

            if (done) {
                alert('Categoría añadida correctamente.');
            } else {
                alert('Error al añadir la categoría: ' + error);
            }
        }
    }

    handleRemoveCategory = (name) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;

            let categories = this.onSaveCategories();

            try {
                //Busco el vehículo seleccionado
                let category = categories.find(c => c.name === name);
                if (category) {
                    //Elimino la categoría
                    this[MODEL].removeCategory(category);

                    //Actualizamos el menú de categorías
                    let categories = this.onSaveCategories();
                    this[VIEW].showCategoriesInMenu(categories);
                    this[VIEW].bindCategoriesListInMenu(this.handleVehiclesCategoryList);

                    done = true;
                } else {
                    throw new Error('La categoría no existe en el sistema.');
                }
            } catch (err) {
                done = false;
                error = err.message;
            }


            if (done) {
                alert('Categoría eliminada correctamente.');
            } else {
                alert('Error al eliminar la categoría: ' + error);
            }
        }
    }

    handleAssignCategory = (license, categoryName, action) => {
        if (!this[USER]) {
            this[VIEW].showErrorUserMessage();
        } else {
            let done;
            let error;

            let vehicles = this.onSaveVehicles();
            let categories = this.onSaveCategories();

            try {
                let selectedVehicle = vehicles.find(v => v.license === license);
                let selectedCategory = categories.find(c => c.name === categoryName);

                if (selectedVehicle && selectedCategory) {
                    if (action === 'assign') {
                        //Asigna la categoría al vehículo
                        this[MODEL].assignCategoryToVehicle(selectedVehicle, selectedCategory);
                    } else if (action === "deassign") {
                        this[MODEL].deassignCategoryToVehicle(selectedVehicle, selectedCategory);
                    }
                    done = true;
                } else {
                    error = 'El vehículo o la categoría no existen en el sistema.';
                    done = false;
                }
            } catch (err) {
                done = false;
                error = err.message;
            }

            if (done) {
                alert(`Categoría ${action === "assign" ? "asignada" : "desasignada"} correctamente.`);
            } else {
                alert('Error: ' + error);
            }
        }
    }

    //CARGA DE DATOS


    async [LOAD_MANAGER_OBJECTS]() {
        const response = await fetch('./src/js/data/data.json');
        const data = await response.json();


        //Categorías
        for (const literalCategory of data.categories) {
            const category = this[MODEL].createCategory(literalCategory.name);
            category.description = literalCategory.description ? literalCategory.description : '';
            this[MODEL].addCategory(category);
        }

        //Localizaciones
        for (const literalLocation of data.locations) {
            const location = this[MODEL].createLocation(literalLocation.name, literalLocation.address);
            const coord = this[MODEL].createCoordinate(literalLocation.location[0], literalLocation.location[1]);
            location.location = coord;
            this[MODEL].addLocation(location);
        }

        //Vehículos
        for (const literalVan of data.vehicles.van) {
            const van = this[MODEL].createVan(literalVan.license, literalVan.brand, literalVan.model, literalVan.price, literalVan.payload);
            van.image = literalVan.image ? literalVan.image : '';
            van.description = literalVan.description ? literalVan.description : '';
            this[MODEL].addVehicle(van);

            let locations = this.onSaveLocations();
            let categories = this.onSaveCategories();

            let selectedLocation = locations.find(l => l.name === literalVan.location);
            this[MODEL].assignLocationToVehicle(van, selectedLocation);

            let selectedCategories = [];
            for (const category of literalVan.category) {
                selectedCategories.push(categories.find(c => c.name === category));
            }
            this[MODEL].assignCategoryToVehicle(van, ...selectedCategories);
        }

        for (const literalCar of data.vehicles.car) {
            const car = this[MODEL].createCar(literalCar.license, literalCar.brand, literalCar.model, literalCar.price, literalCar.passengers);
            car.image = literalCar.image ? literalCar.image : '';
            car.description = literalCar.description ? literalCar.description : '';
            this[MODEL].addVehicle(car);

            let locations = this.onSaveLocations();
            let categories = this.onSaveCategories();

            let selectedLocation = locations.find(l => l.name === literalCar.location);
            this[MODEL].assignLocationToVehicle(car, selectedLocation);

            let selectedCategories = [];
            for (const category of literalCar.category) {
                selectedCategories.push(categories.find(c => c.name === category));
            }
            this[MODEL].assignCategoryToVehicle(car, ...selectedCategories);
        }

        //Clientes y rentals
        for (const literalCustomer of data.customers) {
            const customer = this[MODEL].createCustomer(literalCustomer.id, literalCustomer.name);
            this[MODEL].addCustomer(customer);

            let vehicles = this.onSaveVehicles();
            let rentedVehicle = vehicles.find(v => v.license === literalCustomer.rentedVehicle);
            let date = new Date(literalCustomer.rentDate)

            this[MODEL].rentVehicle(rentedVehicle, customer, date);
        }
    }

    //se borra el parámetro data y se sustituye por el método LOAD_MANAGER_OBJECTS  ---  tarea 7
    onLoad = () => {
        //Compruebo que se ha aceptado las cookies, si no, se muestra el mensaje de cookies he decir que no se controla del todo que estén
        //aceptadas, puesto que puede darse a los botones tras el mensaje de cookies lo que hace que se quite y se pueda navegar sin problemas
        if (getCookie('acceptedCookieMessage') !== 'true') {
            this[VIEW].showCookiesMessage();
        }

        const userCookie = getCookie('activeUser');
        if (userCookie) {
            const user = this[AUTH].getUser(userCookie);
            if (user) {
                this[USER] = user;
                this.onOpenSession();
            }
        } else {
            this.onCloseSession();
        }


        //Carga de datos desde el JSON Debo poner async y await ya que no me salían correctamente los datos al cargar
        //Se ejecutaba antes los métodos de show antes de cargar del todo los datos y por eso no me los mostraba hasta que le daba
        //de nuevo a inicio
        this[LOAD_MANAGER_OBJECTS]().then(() => {

            //Muestro las categorías al cargar la página
            let categories = this.onSaveCategories();
            let locations = this.onSaveLocations();


            //Debo usar los métodos siguientes en este apartado también, 
            //puesto que si no, no me coge bien los datos y las partes del html
            this[VIEW].showCategoriesInMenu(categories);
            this[VIEW].showCategoriesMain(categories);
            this[VIEW].bindCategoriesList(this.handleVehiclesCategoryList);
            this[VIEW].bindCategoriesListInMenu(this.handleVehiclesCategoryList);
            this[VIEW].showLocationsInMenu(locations);
            this[VIEW].bindLocationsList(this.handleLocationsList);
            this[VIEW].bindCloseWindows(this.handleCloseWindows);

            //Muestro los vehículos aleatorios al cargar la página
            let vehicles = this.onSaveVehicles();
            this[VIEW].showRandomVehicles(vehicles);
            this[VIEW].bindRandomVehicles(this.handleVehiclesList);

            this[VIEW].showLocationsMap(locations);
        }
        );

        // for (const toAdd of data) {
        //     this[MODEL].addVehicle(toAdd.instance);
        //     this[MODEL].assignCategoryToVehicle(toAdd.instance, ...toAdd.categories);
        //     this[MODEL].assignLocationToVehicle(toAdd.instance, toAdd.location);
        // }

    };

    //Se sustituye por el método LOAD_MANAGER_OBJECTS  ---  tarea 7
    // onLoadRentals = (data) => {
    //     for (const toAdd of data) {
    //         this[MODEL].addCustomer(toAdd.instance);
    //         this[MODEL].rentVehicle(toAdd.vehicle, toAdd.instance, toAdd.date);
    //     }
    // };

    //Creo dos métodos que devuelven un array de los vehículos y categorías guardados para evitar repetir tanto código
    onSaveVehicles = () => {
        let vehicles = [];
        for (const vehicle of this[MODEL].vehicles) {
            vehicles.push(vehicle);
        }
        return vehicles;
    };

    onSaveCategories = () => {
        let categories = [];
        for (const category of this[MODEL].categories) {
            categories.push(category);
        }
        return categories;
    };

    onSaveLocations = () => {
        let locations = [];
        for (const location of this[MODEL].locations) {
            locations.push(location);
        }
        return locations;
    };


    // ----- Tarea 7 GESTIÓN DEL USUARIO ------

    //Cuando está abierta la sesión.
    onOpenSession() {
        this.onInit();
        this[VIEW].showAuthUserProfile(this[USER]);
        this[VIEW].bindCloseSession(this.handleCloseSession);
        this[VIEW].showAdminMenu();
        this[VIEW].bindAdministrationMenu(this.handleAdministrationMenu);
        this[VIEW].showFavoriteVehiclesNav();
        this[VIEW].bindFavoriteVehicles(this.handleFavoriteVehicles);

    }

    //Cuando no está abierta la sesión
    onCloseSession() {
        this[USER] = null;
        this[VIEW].showIdentificationLink();
        this[VIEW].bindIdentificationLink(this.handleLoginForm);
        this[VIEW].removeAdminMenu();
        this[VIEW].removeFavoriteVehiclesNav();
    }

    //Función cuando cierra la sesión el usuario
    handleCloseSession = () => {
        this.onCloseSession();
        this.onInit();
    }

    //Función para mostrar el formulario de Login
    handleLoginForm = () => {
        this[VIEW].showLoginForm();
        this[VIEW].bindLoginForm(this.handleLogin);
    }

    //Manejador para el formulario de login
    handleLogin = (username, password, remember) => {
        if (this[AUTH].validateUser(username, password)) {
            this[USER] = this[AUTH].getUser(username);
            this.onOpenSession();
            if (remember) {
                this[VIEW].setUserCookie(this[USER]);
            }
        } else {
            this[VIEW].showInvalidUserMessage();
        }
    }


    // VEHÍCULOS FAVORITOS



    //Manejador para el enlace a favoritos
    handleFavoriteVehicles = () => {
        //Recupero las matrículas de los vehículos favoritos
        let licenses = this[VIEW].getFavoriteVehiclesLicense(this[USER]);

        //Los busco en el array de vehículos y los muestro
        let vehicles = this.onSaveVehicles();
        let favoriteVehicles = vehicles.filter(v => licenses.includes(v.license));
        this[VIEW].showFavoriteVehiclesMain(favoriteVehicles);

        // Funcionalidad de los enlaces de los vehículos favoritos
        this[VIEW].bindFavoriteVehiclesList(this.handleShowFavoriteVehicleData);
        this[VIEW].bindRemoveFavoriteVehicle(this.handleRemoveFavoriteVehicle);
    }

    //Manejador para añadir un vehículo a favoritos
    handleAddFavoriteVehicle = (license) => {
        this[VIEW].addFavoriteVehicle(license, this[USER]);
    }

    //Manejador para eliminar un vehículo de favoritos ----- ESTO NO LO PIDE, PERO CREO QUE ES INTERESANTE HACERLO
    handleRemoveFavoriteVehicle = (license) => {
        this[VIEW].removeFavoriteVehicle(license, this[USER]);

        //Actualizo la lista de vehículos favoritos
        //Recupero las matrículas de los vehículos favoritos
        let licenses = this[VIEW].getFavoriteVehiclesLicense(this[USER]);

        //Los busco en el array de vehículos y los muestro
        let vehicles = this.onSaveVehicles();
        let favoriteVehicles = vehicles.filter(v => licenses.includes(v.license));
        this[VIEW].showFavoriteVehiclesMain(favoriteVehicles);

        // Funcionalidad de los enlaces de los vehículos favoritos
        this[VIEW].bindFavoriteVehiclesList(this.handleShowFavoriteVehicleData);
        this[VIEW].bindRemoveFavoriteVehicle(this.handleRemoveFavoriteVehicle);
    }

    //Manejador para mostrar la información del vehículo favorito
    handleShowFavoriteVehicleData = (license) => {
        let vehicles = this.onSaveVehicles();

        //Busco el objeto vehículo seleccionado
        const vehicle = vehicles.find(v => v.license === license.type);

        //Muestro la información del vehículo
        this[VIEW].showVehicleData(vehicles, license, this[MODEL].getCategoriesFromVehicle(vehicle),
            this[MODEL].getLocationFromVehicle(vehicle));

        //Da funcionalidad a los enlaces de las categorías y localizaciones
        this[VIEW].bindCategoriesOfVehicle(this.handleVehiclesCategoryList);
        this[VIEW].bindLocationOfVehicle(this.handleLocationsList);

        //Da funcionalidad al botón de más información
        this[VIEW].bindShowVehicleInNewWindow(this.handleShowVehicleInNewWindow);
        this[VIEW].bindAddFavoriteVehicle(this.handleAddFavoriteVehicle);
    }



    // BACKUP 



    handleBackup() {

        let vehicles = this.onSaveVehicles();
        let categories = this.onSaveCategories();
        let locations = this.onSaveLocations();

        const datos = {
            vehicles: vehicles,
            categories: categories,
            locations: locations
        };

        const jsonData = JSON.stringify(datos, null, 2);

        // Creamos la solicitud AJAX
        fetch('./writeJSONBackup.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'jsonObj=' + encodeURIComponent(jsonData)
        })
            .then(response => response.text())
            .then(rutaArchivo => {
                document.getElementById('backupMessage').textContent =
                    'Backup creado correctamente: ' + rutaArchivo;
            })
            .catch(error => {
                document.getElementById('backupMessage').textContent =
                    'Error al crear el backup: ' + error;
            });
    }
}

export default RentalManagerController;