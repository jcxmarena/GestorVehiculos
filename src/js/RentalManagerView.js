/* He intentado hacer tanto el punto 12 como el 13, pero me ha sido imposible, por mucho que leía y veía el ejercicio resuelto no entendía el funcionamiento.
Sobre todo con el modal, he intentado que me lo mostrara pero me saltaban errores que no lograba resolver. No está completo, pero he dejado parte de lo que he 
hecho comentado.
Respecto al buscador, tampoco entendía muy bien lo que se pedía, si era en una página aparte o en el main del propio html, por eso no he seguido configurándolo,
además que tampoco sabía cómo seguir.
Me gustaría, si fuera posible, que subiera o me ofreciera una posible solución para estos dos puntos. Gracias */

import { newVehicleValidation, newLocationValidation, newCategoryValidation } from "./validation.js";
import { setCookie } from "./util.js";

const EXCECUTE_HANDLER = Symbol('excecuteHandler');

class RentalManagerView {
    constructor() {
        this.main = document.getElementsByTagName('main')[0];
        this.menu = document.querySelector('.navbar-nav');
        this.vehicleWindow = null;
        this.vehicleWindows = new Map();
    }

    [EXCECUTE_HANDLER](handler, handlerArguments, scrollElement, data, url, event) {
        handler(...handlerArguments);
        const scroll = document.querySelector(scrollElement);
        if (scroll) scroll.scrollIntoView();
        history.pushState(data, null, url);
        event.preventDefault();
    }

    init() {
        this.main.replaceChildren();
        this.main.insertAdjacentHTML('afterbegin',
            `<div id="categoriesMain" data-type="list">
            
            </div>
            <div id="vehiclesMain" data-type="list" >
            </div>
            <div class="container" id="mapContainer">
            </div>`
        );
    }

    //HTML para mostrar las categorías en el menú
    showCategoriesInMenu(categ) {
        const container = document.getElementById('category-list-menu');
        //Limpio el contenido anterior por si se ha añadido algo en la navegación
        container.innerHTML = '';
        for (const category of categ) {
            container.insertAdjacentHTML('beforeend', `<li><a data-category="${category.name}" class="dropdown-item" href="#category-list">${category.name}</a></li>`);
        }

    }

    //HTML para mostrar las localizaciones en el menú
    showLocationsInMenu(locat) {
        const container = document.getElementById('location-list-menu');
        //Limpio el contenido anterior por si se ha añadido algo en la navegación
        container.innerHTML = '';
        for (const location of locat) {
            container.insertAdjacentHTML('beforeend', `<li><a data-location="${location.name}" class="dropdown-item" href="#location-list">${location.name}</a></li>`);
        }
    }

    //HTML para mostrar las categorías en la página principal
    showCategoriesMain(categ) {
        this.categoriesMain = document.getElementById('categoriesMain');
        this.categoriesMain.replaceChildren();
        this.categoriesMain.classList.add("justify-content-center", "align-items-center");

        let html = `<h3 class="display-5 text-center">CATEGORÍAS</h3>
            <div class="row" id="category-list-main">`;
        for (const category of categ) {
            //Añade un div por cada categoría, con su imagen, nombre y descripción
            html += `
                <div class="col-lg-4 col-md-7 mb-4">
                    <a href="#category-list" data-category="${category.name}">
                        <div class="cat-list-image">
                            <img alt="${category.name}" src="./src/img/${category.name}.png" class="rounded mx-auto d-block"/>
                        </div>
                        <div class="cat-list-name text-center">
                            <h5>${category.name}</h5>
                        </div>
                        <div class="cat-list-description text-center">
                            <p>${category.description}</p>
                        </div>
                    </a>
                </div>`;
        }

        html += `</div>`; // Cierre del contenedor principal
        //Se añade antes del final a categoriesMain
        this.categoriesMain.insertAdjacentHTML('beforeend', html);
    }

    //HTML para mostrar los vehículos aleatorios en la página principal
    showRandomVehicles(vehicles) {
        this.vehiclesMain = document.getElementById('vehiclesMain');
        this.vehiclesMain.replaceChildren();

        // Seleccionar 3 vehículos aleatorios
        let randomVehicles = vehicles;
        // Mezcla el array
        randomVehicles.sort(() => Math.random() - 0.5)
        //Cojo los 3 primeros
        randomVehicles = randomVehicles.slice(0, 3);
        let html = `<h3 class="display-5 text-center">VEHÍCULOS DESTACADOS</h3>
            <div class="row" id="veh-list">`;
        for (const veh of randomVehicles) {
            html += `
                <div class="col-lg-4 col-md-7 mb-4">
                    <a href="#vehicles-list-random" data-type="${veh.license}">
                        <div class="veh-list-image">
                            <img alt="${veh.brand} ${veh.model}" src="${veh.image}" class="mx-auto d-block"/>
                        </div>
                        <div class="veh-list-name text-center">
                            <h5>${veh.brand} ${veh.model}</h5>
                        </div>
                    </a>
                </div>`;
        }

        html += `</div>`; // Cierre del contenedor principal
        this.vehiclesMain.insertAdjacentHTML('beforeend', html);
    }

    //HTML para mostrar un mapa con todos los concesionarios en el inicio
    showLocationsMap(locations) {
        //Elimino el interior del mapContainer
        let container = document.getElementById('mapContainer');
        if(container) {
            container.innerHTML = '<div class="mb-4" id="mapid" style="height: 350px; border: 2px solid #000000;"></div>';
        }

        //Pongo unas coordenadas de Madrid para que esté en el centro con un zoom de 6 que abarca casi toda la península
        let map = L.map('mapid').setView([40.4139763, -3.7129535], 6);
        L.tileLayer('http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: 'Map data &copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors, <a href="http://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, Imagery © <a href="http://cloudmade.com">CloudMade</a>',
            maxZoom: 18
        }).addTo(map);

        //Añado los marcadores con las localizaciones que se aporten como parámetro y su popup que se activará al clicar en el marcador
        for (const locat of locations) {
            let marker = L.marker([locat.location.latitude, locat.location.longitude]).addTo(map);
            marker.bindPopup(`<strong>${locat.name}</strong><br>${locat.address}`);
        }
    }

    //HTML para mostrar los datos de un vehículo
    showVehicleData(vehicles, license, categories, location) {
        this.main.replaceChildren();
        //Creación elemento div para el vehiculo
        const container = document.createElement('div');
        container.id = 'vehicle-data';
        container.classList.add('container');


        //Si lo encuentra, se añadirá html, si no, se muestra otro mensaje
        if (vehicles.find(v => v.license === license.type)) {
            //Vehículo seleccionado
            const vehicle = vehicles.find(v => v.license === license.type);
            //Marca y modelo a modo de título
            container.insertAdjacentHTML('afterbegin', `
                <h1 class="display-3 text-center">${vehicle.brand} ${vehicle.model}</h1><br>`);
            const div = document.createElement('div');
            //Características para saber si tiene o no esas, en caso de tener guarda el dato, si no se queda en blanco
            let passengers = vehicle.passengers ? vehicle.passengers : '';
            let payload = vehicle.payload ? vehicle.payload : '';
            let html = `
                <div class="mb-4 text-center">    
                    <div class="veh-image text-center">
                        <img alt="${vehicle.model}" src="${vehicle.image}" class="mx-auto d-block"/>
                    </div>
                    <div class="text-center">
                        <p>Precio: ${vehicle.price} €/día</p>
                        <p>Matrícula: ${vehicle.license}</p>`;

            //Según la característica que tenga se mostrará un texto u otro
            if (passengers) {
                html += `<p>Capacidad Pasajeros: ${vehicle.passengers}</p>`;
            }
            if (payload) {
                html += `<p>MMA: ${vehicle.payload}</p>`;
            }

            //Añado las categorías y la localización del vehículo con su enlace
            html += `<div class="row">
                <div id="vehicle-categories" class="col-md-6 text-center">
                    <h4 class="text-info"><u>Categorías:</u></h4>`;

            for (const cat of categories) {
                html += `<a href="#category-list" data-category="${cat.name}">${cat.name}</a><br>`;
            };
            html += `</div>
                <div id="vehicle-location" class="col-md-6 text-center">
                    <h4 class="text-info"><u>Localización:</u></h4>`;


            if (location) {
                //Añado la localización del vehículo con su enlace si existiera (añadido en tarea 6)
                html += `<a href="#location-list" data-location="${location.name}">${location.name}</a>
                    </div>
                    </div> <br>`;
            } else {
                html += `<p class="text-danger">Vehículo en proceso de reubicación</p>
                    </div>
                    </div> <br>`;
            }


            //Adición de botón para la información en una nueva ventana
            html += `<div class="text-center">
                <button id="b-infoVehicle" data-vehicle="${vehicle.license}" class="btn btn-secondary">Más información</button>
                <button id="b-addFavorite" data-vehicle="${vehicle.license}" class="btn btn-outline-info">Añadir a favoritos</button>
            </div>`;

            html += `</div></div>`;//Cierre div general y características

            //Se inserta al elemento div
            div.insertAdjacentHTML('beforeend', html);
            container.append(div);
        } else {
            container.insertAdjacentHTML('afterbegin', `<p>No existen datos del vehículo</p>`);
        }
        //Se añade al main todo el contenedor
        this.main.append(container);
    }

    //HTML para mostrar los vehículos de una categoría	
    listVehiclesInCategory(vehicles, name) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        //Creo elemento div para la categoría
        const container = document.createElement('div');
        container.id = 'vehicle-category-list';
        container.classList.add('container', 'text-center');
        container.insertAdjacentHTML('afterbegin', `<h1 class="display-3 text-center justify-content-center align-items-center">${name}</h1><br>`);
        container.insertAdjacentHTML('beforeend', `<div class="row"></div>`);

        //Bucle para mostrar todos los vehículos
        for (const veh of vehicles) {
            const div = document.createElement('div');
            div.classList.add('col-md-6', 'text-center');
            div.insertAdjacentHTML('beforeend', `
                    <a href="#vehicles-list-category" data-type="${veh.license}">
                        <div class="veh-list-image">
                            <img alt="${veh.brand} ${veh.model}" src="${veh.image}" class="imagenVehiculosCategoria mx-auto d-block"/>
                        </div>
                        <div class="veh-list-name text-center">
                            <h5>${veh.brand} ${veh.model}</h5>
                        </div>
                    </a>`);
            container.children[2].append(div);
        }
        //se añade al main el contenedor
        this.main.append(container);
    }

    //HTML para mostrar los vehículos de una localización
    listVehiclesInLocation(vehicles, location) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        //Creo elemento div para la categoría
        const container = document.createElement('div');
        container.id = 'vehicle-location-list';
        container.classList.add('container', 'text-center');
        container.insertAdjacentHTML('afterbegin', `<h1 class="display-3 text-center justify-content-center align-items-center">${location.name}</h1><br>
            <div class="text-center">Vehículos disponibles en ${location.address}</div>
            <br>
            <div class="container">
                <div class="mb-4" id="mapid" style="height: 350px; border: 2px solid #000000;"></div>
            </div>
            <div class="row mb-3"></div>`);

        //Bucle para mostrar todos los vehículos
        for (const veh of vehicles) {
            const div = document.createElement('div');
            div.classList.add('col-md-4', 'text-center');
            div.insertAdjacentHTML('beforeend', `
                    <a href="#vehicles-list-location" data-type="${veh.license}">
                        <div class="veh-list-image">
                            <img alt="${veh.brand} ${veh.model}" src="${veh.image}" class="imagenVehiculosCategoria mx-auto d-block"/>
                        </div>
                        <div class="veh-list-name text-center">
                            <h5>${veh.brand} ${veh.model}</h5>
                        </div>
                    </a>`);
            container.querySelector('.row').append(div);
        }
        //se añade al main el contenedor
        this.main.append(container);
        let map = L.map('mapid').setView([location.location.latitude, location.location.longitude], 15);
        L.tileLayer('http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: 'Map data &copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors, <a href="http://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, Imagery © <a href="http://cloudmade.com">CloudMade</a>',
            maxZoom: 18
        }).addTo(map);
        L.marker([location.location.latitude, location.location.longitude]).addTo(map);
    }

    //HTML para mostrar los datos de un vehículo en una nueva ventana
    showVehicleInNewWindow(vehicle, message) {
        const main = this.vehicleWindow.document.querySelector('main');
        const header = this.vehicleWindow.document.querySelector('header');
        main.replaceChildren();
        header.replaceChildren();
        let container;
        if (vehicle) {
            this.vehicleWindow.document.title = `${vehicle.brand} - ${vehicle.model}`;
            header.insertAdjacentHTML('beforeend', `<h1 data-vehicle="${vehicle.license}" class="display-3 text-center">${vehicle.brand} - ${vehicle.model}</h1>`);
            container = document.createElement('div');
            container.id = 'single-vehicle';
            container.classList.add('container');
            container.classList.add('mt-5');
            container.classList.add('mb-5');
            let html = `<div class="row d-flex justify-content-center">
                        <div class="col-md-10">
                            <div class="card">
                                <div class="row">
                                    <div class="col-md-12">
                                        <img id="main-image" src="${vehicle.image}" class="imagenVehiculosCategoria mx-auto d-block"/>
                                    </div>
                                    <div class="col-md-12">
                                        <div class="p-4">
                                                <span class="text-uppercase text-muted">${vehicle.brand}</span>
                                                <h5 class="text-uppercase fw-bold">${vehicle.model}</h5>
                                                <p>
                                                    PRECIO: ${vehicle.price} €/DÍA
                                                </p>
                                                <p>MATRÍCULA: ${vehicle.license}</p>
                                                <p>${vehicle.description}</p>`;

            //Según la característica que tenga se mostrará un texto u otro
            let passengers = vehicle.passengers ? vehicle.passengers : '';
            let payload = vehicle.payload ? vehicle.payload : '';
            let rented = vehicle.isRented;

            if (passengers) {
                html += `<p class="mb-1">Capacidad Pasajeros: ${vehicle.passengers}</p>`;
            }
            if (payload) {
                html += `<p class="mb-1">MMA: ${vehicle.payload}</p>`;
            }
            if (rented) {
                html += `<p class="text-danger">Vehículo no disponible actualmente</p>`;
            } else {
                html += `<p class="text-success">Vehículo disponible</p>`;
            }


            //Cierre de todos los divs y añado la descripción del vehículo
            html += `                      </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
            container.insertAdjacentHTML('beforeend', html);
        } else {
            container = document.createElement('div');
            container.classList.add('container');
            container.classList.add('mt-5');
            container.classList.add('mb-5');
            container.insertAdjacentHTML('beforeend', `<div class="row d-flex justify-content-center">${message}</div>`);
        }
        main.append(container);

        //Se añade botón para cerrar la ventana
        main.insertAdjacentHTML('beforeend', `<div class="text-center">
            <button class="btn btn-danger text-uppercase m-2 px-4" onClick="window.close()">Cerrar</button>
            </div>`);
    }


    //Mostrar el formulario de añadir un vehículo
    showAddVehicleForm(categories, locations) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">AÑADIR VEHÍCULO</h1><br>
            <fieldset class="container">`;

        //Formulario

        html += `<form name="fAddVehicle" role="form" class="row g-3" novalidate>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncLicense">Matrícula</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncLicense" name="ncLicense" pattern="^[0-9]{4}[A-Z]{3}$" placeholder="Formato: 1234ABC" required>
                    <div class="invalid-feedback">Campo obligatorio. Formato 1234ABC</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncBrand">Marca</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncBrand" name="ncBrand" required>
                    <div class="invalid-feedback">Campo obligatorio</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncModel">Modelo</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncModel" name="ncModel" required>
                    <div class="invalid-feedback">Campo obligatorio</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncPrice">Precio/día</label>
                <div class="input-group">
                    <input type="number" class="form-control" id="ncPrice" name="ncPrice" min="1" step="0.01" required>
                    <div class="invalid-feedback">Campo obligatorio</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncCategoryGroup">Categorías (mínimo una)</label>
                <div class="input-group" id="ncCategoryGroup">`;

        //Añadir las categorías al select
        for (const category of categories) {
            html += `<input class="form-check-input form-check-inline" type="checkbox" 
                        id="cat-${category.name}" 
                        name="categories" 
                        value="${category.name}">
                    <label class="form-check-label me-3" for="cat-${category.name}">${category.name}</label>`;
        }

        //Sigue el formulario con otro select para la localización
        html += `   
                    <div class="invalid-feedback" id="categoryError">El vehículo debe pertenecer al menos a una categoría</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncLocation">Localización</label>
                <div class="input-group">
                    <select class="form-control" id="ncLocation" name="ncLocation">`;

        //Añadir las localizaciones al select
        for (const location of locations) {
            html += `<option value="${location.name}">${location.name}</option>`;
        }

        //Sigue el formulario con descripción, imagen, y un campo radio para el tipo, que hará que se muestren sus respectivos campos
        html += `   </select>
                    <div class="invalid-feedback">Campo obligatorio, sólo una localización</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncDescription">Descripción</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncDescription" name="ncDescription">
                    <div class="invalid-feedback">Campo incorrecto</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncImage">Imagen</label>
                <div class="input-group">
                    <input type="url" class="form-control" id="ncImage" name="ncImage" placeholder="URL de la imagen">
                    <div class="invalid-feedback">Campo incorrecto</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <div class="form-check form-check-inline">
                    <input type="radio" class="form-check-input" id="typeCar" name="type" value="Car">
                    <label class="form-check-label" for="typeCar">Coche</label>
                </div>
                <div class="form-check form-check-inline">
                    <input type="radio" class="form-check-input" id="typeBike" name="type" value="Bike">
                    <label class="form-check-label" for="typeBike">Moto</label>
                </div>
                <div class="form-check form-check-inline">
                    <input type="radio" class="form-check-input" id="typeVan" name="type" value="Van">
                    <label class="form-check-label" for="typeVan">Furgoneta</label>
                </div>
                <div class="invalid-feedback">Campo obligatorio, debe seleccionar uno</div>
            </div>
            <div id="extraFieldContainer" class="col-md-6 mb-3"></div>
            
            <div class="col-md-3 mx-auto text-center">
                <button type="submit" class="btn btn-primary">Añadir</button>
                <button type="reset" class="btn btn-secondary">Limpiar</button>
            </div>

            </form>`;

        //Fin de los contenedores
        html += `</fieldset></div>`;

        this.main.insertAdjacentHTML('beforeend', html);

        //Añadir un nuevo input en función del tipo de vehículo seleccionado en los radios
        const radios = this.main.querySelectorAll('input[name="type"]');
        const extraFieldContainer = this.main.querySelector('#extraFieldContainer');

        radios.forEach(radio => {
            radio.addEventListener('change', (event) => {
                const type = event.target.value;
                let extraFieldHtml = '';

                switch (type) {
                    case 'Car':
                        extraFieldHtml = `
                            <label class="form-label" for="extra">Pasajeros</label>
                            <input type="number" class="form-control" id="extra" name="extra" min="1" required>
                            <div class="invalid-feedback">Campo obligatorio</div>
                            <div class="valid-feedback">Campo correcto</div>`;
                        break;
                    case 'Bike':
                        extraFieldHtml = `
                            <label class="form-label" for="extra">Cilindrada (cc)</label>
                            <input type="number" class="form-control" id="extra" name="extra" min="49" required>
                            <div class="invalid-feedback">Campo obligatorio</div>
                            <div class="valid-feedback">Campo correcto</div>`;
                        break;
                    case 'Van':
                        extraFieldHtml = `
                            <label class="form-label" for="extra">Capacidad de carga (kg)</label>
                            <input type="number" class="form-control" id="extra" name="extra" min="100" required>
                            <div class="invalid-feedback">Campo obligatorio</div>
                            <div class="valid-feedback">Campo correcto</div>`;
                        break;
                }

                extraFieldContainer.innerHTML = extraFieldHtml;
            });
        });
    }

    //Mostrar formulario para eliminar un vehículo
    showRemoveVehicleForm(vehicles) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">ELIMINAR VEHÍCULO</h1><br>
            <div class="container">`;

        //Formulario

        html += `<form name="fRemoveVehicle" role="form">
            <div class="text-center">
                <label class="form-label" for="vehicle">Seleccione vehículo:</label>
                <div class="input-group">
                    <select class="form-control" id="vehicle" name="vehicle">`;

        //Añadir los vehiculos al select
        for (const vehicle of vehicles) {
            html += `<option value="${vehicle.license}">${vehicle.license}-${vehicle.brand}-${vehicle.model}</option>`;
        }

        html += `</select>
                </div>
                <div class="mt-2 text-center">
                    <button type="submit" class="btn btn-primary">Borrar vehículo</button>
                </div>
            </div>
            </form>
            </div>`;

        this.main.insertAdjacentHTML('beforeend', html);
    }

    //Mostrar formulario para crear una nueva localización
    showAddLocationForm() {
        //Borro el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">AÑADIR LOCALIZACIÓN</h1><br>
            <fieldset class="container">`;

        //Formulario

        html += `<form name="fAddLocation" role="form" class="row g-3" novalidate>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncName">Nombre</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncName" name="ncName" required>
                    <div class="invalid-feedback">Campo obligatorio.</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncAddress">Dirección</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncAddress" name="ncAddress" required>
                    <div class="invalid-feedback">Campo obligatorio.</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="container">
                <p class="pt-2 mb-2">Seleccione la ubicación en el mapa: </p>
                <div class="m-2" id="mapid" style="height: 350px; border: 2px solid #000000;">
                </div>
                <div class="input-group">
                    <input type="hidden" id="ncLatitude" name="ncLatitude">
                    <input type="hidden" id="ncLongitude" name="ncLongitude">
                    <div class="invalid-feedback">Campo obligatorio.</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
                
            </div>
            <div class="col-md-3 mx-auto text-center">
                <button type="submit" class="btn btn-primary">Añadir</button>
                <button type="reset" class="btn btn-secondary">Limpiar</button>
            </div>

            </form>`;


        this.main.insertAdjacentHTML('beforeend', html);

        let map = L.map('mapid').setView([38.990831799999995, -3.9206173000000004], 15);
        L.tileLayer('http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: 'Map data &copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors, <a href="http://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, Imagery © <a href="http://cloudmade.com">CloudMade</a>',
            maxZoom: 18
        }).addTo(map);

        let selectedMarker = null;

        map.on('click', function (event) {
            if (selectedMarker) {
                selectedMarker.setLatLng([event.latlng.lat, event.latlng.lng]);
            } else {
                selectedMarker = L.marker([event.latlng.lat, event.latlng.lng]).addTo(map);
            }
            document.forms.fAddLocation.ncLatitude.value = event.latlng.lat;
            document.forms.fAddLocation.ncLongitude.value = event.latlng.lng;

        });

        //Muevo esto de validación a aquí para resetear el mapa
        let form = document.forms.fAddLocation;
        form.addEventListener('reset', (function (event) {
            for (const div of this.querySelectorAll('div.valid-feedback, div.invalid-feedback')) {
                div.classList.remove('d-block');
                div.classList.add('d-none');
            }
            for (const input of this.querySelectorAll('input')) {
                input.classList.remove('is-valid');
                input.classList.remove('is-invalid');
            }
            this.ncName.focus();

            // Limpiar coordenadas
            this.ncLatitude.value = '';
            this.ncLongitude.value = '';

            // Eliminar el marcador del mapa
            if (selectedMarker) {
                map.removeLayer(selectedMarker);
                selectedMarker = null;
            }
        }));
    }

    //Mostrar formulario para eliminar una localización
    showRemoveLocationForm(locations) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">ELIMINAR LOCALIZACIÓN</h1><br>
            <div class="container">`;

        //Formulario

        html += `<form name="fRemoveLocation" role="form">
            <div class="text-center">
                <label class="form-label" for="location">Seleccione localización:</label>
                <div class="input-group">
                    <select class="form-control" id="location" name="location">`;

        //Añadir las localizaciones al select
        for (const location of locations) {
            html += `<option value="${location.name}">${location.name}-${location.address}</option>`;
        }

        html += `</select>
                </div>
                <div class="mt-2 text-center">
                    <button type="submit" class="btn btn-primary">Borrar localización</button>
                </div>
            </div>
            </form>
            </div>`;

        this.main.insertAdjacentHTML('beforeend', html);
    }

    showAddCategoryForm() {
        //Borro el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">AÑADIR CATEGORÍA</h1><br>
            <fieldset class="container">`;

        //Formulario

        html += `<form name="fAddCategory" role="form" class="row g-3" novalidate>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncName">Nombre</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncName" name="ncName" required>
                    <div class="invalid-feedback">Campo obligatorio.</div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label" for="ncDescription">Descripción</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="ncDescription" name="ncDescription">
                    <div class="invalid-feedback"></div>
                    <div class="valid-feedback">Campo correcto</div>
                </div>
            </div>
            <div class="col-md-3 mx-auto text-center">
                <button type="submit" class="btn btn-primary">Añadir</button>
                <button type="reset" class="btn btn-secondary">Limpiar</button>
            </div>

            </form>`;

        this.main.insertAdjacentHTML('beforeend', html);
    }

    //Mostrar formulario para eliminar una categoría
    showRemoveCategoryForm(categories) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">ELIMINAR CATEGORÍA</h1><br>
            <div class="container">`;

        //Formulario

        html += `<form name="fRemoveCategory" role="form">
            <div class="text-center">
                <label class="form-label" for="category">Seleccione categoría:</label>
                <div class="input-group">
                    <select class="form-control" id="category" name="category">`;

        //Añadir las categorías al select
        for (const category of categories) {
            html += `<option value="${category.name}">${category.name}</option>`;
        }

        html += `</select>
                </div>
                <div class="mt-2 text-center">
                    <button type="submit" class="btn btn-primary">Borrar categoría</button>
                </div>
            </div>
            </form>
            </div>`;

        this.main.insertAdjacentHTML('beforeend', html);
    }

    showAssignCategoryForm(vehicles, categories) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        let html = "";
        //Creo el contenedor para el formulario y el título
        html += `<div class="container-fluid bg-secondary p-2 text-dark bg-opacity-50">
            <h1 class="display-5 text-center">ASIGNAR/DESASIGNAR CATEGORÍA</h1><br>
            <div class="container">`;

        //Formulario

        html += `<form name="fAssignCategory" role="form">
            <div class="text-center">
                <label class="form-label" for="vehicle">Seleccione vehículo:</label>
                <div class="input-group">
                    <select class="form-control" id="vehicle" name="vehicle">`;

        for (const vehicle of vehicles) {
            html += `<option value="${vehicle.license}">${vehicle.license}-${vehicle.brand}-${vehicle.model}</option>`;
        }

        //Añadir los vehículos al select
        html += `  </select>
                </div>  
            </div>
            <div class="text-center">
                <label class="form-label" for="category">Seleccione categoría:</label>
                <div class="input-group">
                    <select class="form-control" id="category" name="category">`;

        //Añadir las categorías al select
        for (const category of categories) {
            html += `<option value="${category.name}">${category.name}</option>`;
        }

        html += `</select>
                </div>
                <div class="mt-2 text-center">
                    <button type="submit" name="action" value="assign" class="btn btn-primary">Asignar categoría</button>
                    <button type="submit" name="action" value="deassign" class="btn btn-danger">Desasignar categoría</button>
                </div>
            </div>
            </form>
            </div>`;

        this.main.insertAdjacentHTML('beforeend', html);
    }


    //Funcionalidad init y logo
    bindInit(handler) {
        document.getElementById('init').addEventListener('click', (event) => {
            this[EXCECUTE_HANDLER](handler, [], 'body', { action: 'init' }, '#', event);
        });
        document.getElementById('logo').addEventListener('click', (event) => {
            this[EXCECUTE_HANDLER](handler, [], 'body', { action: 'init' }, '#', event);
        });

    }

    //Funcionalidad del enlace Cerrar Ventanas abiertas
    bindCloseWindows(handler) {
        document.getElementById('closeWindows').addEventListener('click', (event) => {
            handler();
        });
    }

    //Función para cerrar todas las ventanas abiertas
    closeWindows() {
        this.vehicleWindows.forEach((window) => {
            if (!window.closed) {
                window.close();
            }
        })
    }

    //Funcionalidad de los enlaces de categorías de la página principal
    bindCategoriesList(handler) {
        const categoryList = document.getElementById('category-list-main');
        const links = categoryList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { category } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [category],
                    '#category-list',
                    { action: 'categoriesList', category },
                    '#category-list',
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de las categorías en el menú
    bindCategoriesListInMenu(handler) {
        const navCats = document.getElementById('category-list-menu');
        const links = navCats.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { category } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [category],
                    '#category-list-menu',
                    { action: 'categoriesListInMenu', category },
                    '#category-list-menu',
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de categorías del vehículo
    bindCategoriesOfVehicle(handler) {
        const categoryList = document.getElementById('vehicle-categories');
        const links = categoryList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { category } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [category],
                    '#category-list-vehicle',
                    { action: 'categoryOfVehicle', category },
                    '#category-list-vehicle',
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de las localizaciones en el menú
    bindLocationsList(handler) {
        const navLoc = document.getElementById('location-list-menu');
        const links = navLoc.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { location } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [location],
                    `#location-list`,
                    { action: 'locationsList', location },
                    `#location-list`,
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de la localización de un vehículo
    bindLocationOfVehicle(handler) {
        const navLoc = document.getElementById('vehicle-location');
        const links = navLoc.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { location } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [location],
                    `#location-list-vehicle`,
                    { action: 'locationListVehicle', location },
                    `#location-list-vehicle`,
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de los vehículos de una categoría
    bindVehiclesListCategory(handler) {
        //Función que añade el evento Listen a cada enlace de los vehículos del main al verlos en la categoría
        const vehicleList = document.getElementById('vehicle-category-list');
        const links = vehicleList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const vehicle = { ...event.currentTarget.dataset };
                this[EXCECUTE_HANDLER](
                    handler,
                    [vehicle],
                    '#vehicles-list-category',
                    { action: 'vehiclesListCategory', vehicle },
                    '#vehicles-list-category',
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de los vehículos de una localización
    bindVehiclesListLocation(handler) {
        //Función que añade el evento Listen a cada enlace de los vehículos del main al verlos en la categoría
        const vehicleList = document.getElementById('vehicle-location-list');
        const links = vehicleList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const vehicle = { ...event.currentTarget.dataset };
                this[EXCECUTE_HANDLER](
                    handler,
                    [vehicle],
                    '#vehicles-list-location',
                    { action: 'vehiclesListLocation', vehicle },
                    '#vehicles-list-location',
                    event,
                );
            });
        }
    }

    //Funcionalidad de los enlaces de los vehículos aleatorios de la página principal
    bindRandomVehicles(handler) {
        //Función que añade el evento Listen a cada enlace de los vehículos del main
        const vehicleList = document.getElementById('vehiclesMain');
        const links = vehicleList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const vehicle = { ...event.currentTarget.dataset };
                this[EXCECUTE_HANDLER](
                    handler,
                    [vehicle],
                    '#vehicles-list-random',
                    { action: 'vehiclesListRandom', vehicle },
                    '#vehicles-list-random',
                    event,
                );
            });
        }
    }

    bindShowVehicleInNewWindow(handler) {
        const bOpen = document.getElementById('b-infoVehicle');
        bOpen.addEventListener('click', (event) => {
            const license = event.target.dataset.vehicle;
            let newWindow;

            //Si ya está abierta la ventana, se enfoca o se abre una nueva si está cerrada
            if (this.vehicleWindows.has(license)) {
                this.vehicleWindow = this.vehicleWindows.get(license);

                if (this.vehicleWindow.closed) {
                    //Si la ventana está cerrada, elimino la entrada del map, se abre una nueva, y vuelvo a hacer la entrada en el map con la nueva
                    this.vehicleWindows.delete(license);
                    newWindow = window.open('vehicle.html', `VehicleWindow_${license}`, 'width=1100, height=800, top=80, left=80, titlebar=yes, toolbar=no, menubar=no, location=no');
                    this.vehicleWindows.set(license, newWindow);
                    this.vehicleWindow = newWindow;
                } else {
                    //Si está abierta, se enfoca y sale de la función
                    this.vehicleWindow.focus();
                    return;
                }
            } else {
                //Si no está en el map, se abre una nueva y se añade el listener
                newWindow = window.open('vehicle.html', `VehicleWindow_${license}`, 'width=1100, height=800, top=80, left=80, titlebar=yes, toolbar=no, menubar=no, location=no');
                this.vehicleWindows.set(license, newWindow);
                this.vehicleWindow = newWindow;
            }
            //Se añade el listener con el manejador
            if (newWindow) {
                newWindow.addEventListener('DOMContentLoaded', () => {
                    handler(license);
                });
            }
            //Se enfocará a la ventana
            newWindow.focus();
        });
    }

    //Mostrar el menú de administración
    showAdminMenu() {
        let html = `<li class="nav-item dropdown" id="adminNav">
                            <a class="nav-link dropdown-toggle" href="#" id="navAdmin" role="button"
                                data-bs-toggle="dropdown" aria-expanded="false">Administración</a>
                            <ul class="dropdown-menu" id="administration-list-menu">
                                <li><a data-option="addVehicle" class="dropdown-item" href="#form">Añadir
                                        vehículo</a></li>
                                <li><a data-option="removeVehicle" class="dropdown-item"
                                        href="#form-remove-vehicle">Eliminar vehículo</a></li>
                                <li><a data-option="addLocation" class="dropdown-item" href="#form">Añadir
                                        localización</a></li>
                                <li><a data-option="removeLocation" class="dropdown-item"
                                        href="#form-remove-location">Borrar localización</a></li>
                                <li><a data-option="addCategory" class="dropdown-item" href="#form">Añadir
                                        categoría</a></li>
                                <li><a data-option="removeCategory" class="dropdown-item"
                                        href="#form">Borrar categoría</a></li>
                                <li><a data-option="assignCategory" class="dropdown-item"
                                        href="#form">Asignar/desasignar categoría</a></li>
                                <li><a data-option="backup" class="dropdown-item"
                                        href="#form">Backup</a></li>
                            </ul>
                    </li>`;

        const nav = document.getElementById('navList');
        nav.insertAdjacentHTML("beforeend", html);
    }

    //Funcionalidad de los enlaces de las opciones en el menú
    bindAdministrationMenu(handler) {
        const navLoc = document.getElementById('administration-list-menu');
        const links = navLoc.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const { option } = event.currentTarget.dataset;
                this[EXCECUTE_HANDLER](
                    handler,
                    [option],
                    `#form`,
                    { action: `form`, option },
                    `#form`,
                    event,
                );
            });
        }
    }

    //Funcionalidad de los botones submit de los formularios
    bindAddVehicle(handler) {
        newVehicleValidation(handler);
    }

    bindRemoveVehicle(handler) {
        const form = document.forms['fRemoveVehicle'];
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const licenseVehicle = form.vehicle.value;
            //Confirmación para eliminar el vehículo
            if (confirm(`¿Está seguro de que desea eliminar el vehículo con matrícula ${licenseVehicle}?`)) {
                handler(licenseVehicle);
            } else {
                alert('Operación cancelada');
            }
        });
    }

    bindAddLocation(handler) {
        newLocationValidation(handler);
    }

    bindRemoveLocation(handler) {
        const form = document.forms['fRemoveLocation'];
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameLocation = form.location.value;
            //Confirmación para eliminar el vehículo
            if (confirm(`¿Está seguro de que desea eliminar la localización ${nameLocation}? Los vehículos de dicha ubicación se quedarán sin ubicación determinada`)) {
                handler(nameLocation);
            } else {
                alert('Operación cancelada');
            }
        });
    }

    bindAddCategory(handler) {
        newCategoryValidation(handler);
    }

    bindRemoveCategory(handler) {
        const form = document.forms['fRemoveCategory'];
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameCategory = form.category.value;
            //Confirmación para eliminar el vehículo
            if (confirm(`¿Está seguro de que desea eliminar la categoría ${nameCategory}? Los vehículos de dicha categoría quedarán sin categoría determinada en caso de pertenecer sólo a esta`)) {
                handler(nameCategory);
            } else {
                alert('Operación cancelada');
            }
        });
    }

    bindAssignCategory(handler) {
        const form = document.forms['fAssignCategory'];

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameCategory = form.category.value;
            const licenseVehicle = form.vehicle.value;

            //Saber si es asignar o desasignar
            const action = event.submitter.value;

            if (action === 'assign') {
                //Confirmación para eliminar el vehículo
                if (confirm(`¿Está seguro de que desea ASIGNAR la categoría ${nameCategory} al vehículo con matrícula ${licenseVehicle}?`)) {
                    handler(licenseVehicle, nameCategory, "assign");
                } else {
                    alert('Operación cancelada');
                }
            } else if (action === "deassign") {
                if (confirm(`¿Está seguro de que desea DESASIGNAR la categoría ${nameCategory} del vehículo con matrícula ${licenseVehicle}?`)) {
                    handler(licenseVehicle, nameCategory, "deassign");
                } else {
                    alert('Operación cancelada');
                }
            }

        });
    }




    /* ---------------------------------- TAREA 7 --------------------------------------------- */

    /* --------ALMACENAMIENTO--------- */
    /* Cookies */
    showCookiesMessage() {
        const toast = `<div class="fixed-top p-5 mt-4">
                <div id="cookies-message" class="toast fade show bg-dark text-white w-100 mw-100" role="alert" aria-live="assertive" aria-atomic="true">
                    <div class="toast-header">
                        <h4 class="me-auto">Aviso de uso de cookies</h4>
                        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close" id="btnDismissCookie"></button>
                    </div>
                    <div class="toast-body p-4 d-flex flex-column">
                        <p class="fs-6">
                            Este sitio web almacena datos en cookies para activar su funcionalidad. Para poder utilizar este sitio, estás automáticamente 
                            aceptando el uso de cookies.
                        </p>
                        <div class="ml-auto">
                            <button type="button" class="btn btn-outline-light mr-3 deny" id="btnDenyCookie" data-bs-dismiss="toast">
                                Denegar
                            </button>
                            <button type="button" class="btn btn-primary" id="btnAcceptCookie" data-bs-dismiss="toast">
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
        document.body.insertAdjacentHTML('afterbegin', toast);

        const cookiesMessage = document.getElementById('cookies-message');
        cookiesMessage.addEventListener('hidden.bs.toast', (event) => {
            event.currentTarget.parentElement.remove();
        });

        const btnAcceptCookie = document.getElementById('btnAcceptCookie');
        btnAcceptCookie.addEventListener('click', (event) => {
            setCookie('acceptedCookieMessage', 'true', 1);
        });

        const denyCookieFunction = (event) => {
            this.main.replaceChildren();
            this.main.insertAdjacentHTML('afterbegin', `<div class="container my-3"><div class="alert alert-warning" role="alert">
                        <strong>Para utilizar esta web es necesario aceptar el uso de cookies. Debe recargar la página y aceptar las condicones para seguir navegando. Gracias.</strong>
                    </div></div>`);
            this.categories.remove();
            this.menu.remove();
        };
        const btnDenyCookie = document.getElementById('btnDenyCookie');
        btnDenyCookie.addEventListener('click', denyCookieFunction);
        const btnDismissCookie = document.getElementById('btnDismissCookie');
        btnDismissCookie.addEventListener('click', denyCookieFunction);
    }

    /* Usuario */
    /* Login para autenticar el usuario registrado */
    showLoginForm() {
        this.main.replaceChildren();
        const login = `<div class="container h-100">
                <div class="d-flex justify-content-center h-100">
                    <div class="user_card">
                        <h1 class="display-5 text-center mt-2">INICIAR SESIÓN</h1><br>
                        <div class="d-flex justify-content-center form_container mt-1">
                        <form name="fLogin" role="form" novalidate>
                                <div class="input-group mb-3">
                                    <div class="input-group-append">
                                        <span class="input-group-text"><i class="bi bi-person-circle"></i></span>
                                    </div>
                                    <input type="text" name="username" class="form-control input_user" value="" placeholder="usuario">
                                </div>
                                <div class="input-group mb-2">
                                    <div class="input-group-append">
                                        <span class="input-group-text"><i class="bi bi-key-fill"></i></span>
                                    </div>
                                    <input type="password" name="password" class="form-control input_pass" value="" placeholder="contraseña">
                                </div>
                                <div class="form-group">
                                    <div class="custom-control custom-checkbox">
                                        <input name="remember" type="checkbox" class="custom-control-input" id="customControlInline">
                                        <label class="custom-control-label" for="customControlInline">Recuerdame</label>
                                    </div>
                                </div>
                                <div class="d-flex justify-content-center mt-3 mb-3 login_container">
                                    <button class="btn btn-secondary" type="submit">Acceder</button>
                                </div>
                        </form>
                        </div>
                    </div>
                </div>
            </div>`;
        this.main.insertAdjacentHTML('afterbegin', login);
    }

    //Funcionalidad del botón submit del formulario de login
    bindLoginForm(handler) {
        const form = document.forms.fLogin;
        form.addEventListener('submit', (event) => {
            handler(form.username.value, form.password.value, form.remember.checked);
            event.preventDefault();
        });
    }

    //Muestra el mensaje de error si el usuario y la contraseña no son válidos
    showInvalidUserMessage() {
        this.main.insertAdjacentHTML('beforeend',
            `<div class="container my-3">
                <div class="alert alert-warning" role="alert">
                    <strong>El usuario y la contraseña no son válidos. Inténtelo nuevamente.</strong>
                </div>
            </div>`);
        document.forms.fLogin.reset();
        document.forms.fLogin.username.focus();
    }

    //Muestra error en el main en caso de tratar de hacer una acción que requiera autenticación
    showErrorUserMessage() {
        this.main.replaceChildren();
        this.main.insertAdjacentHTML('beforeend', `<div id="error" class="container my-3"><div class="alert alert-warning" role="alert">
                <strong>Para realizar esta acción es necesario estar autenticado.</strong>
            </div></div>`);
        document.getElementById('error').scrollIntoView();
    }

    //Muestra el saludo y el enlace para cerrar sesión
    showAuthUserProfile(user) {
        const userArea = document.getElementById('userArea');
        userArea.replaceChildren();
        userArea.insertAdjacentHTML('afterbegin', `<div class="account d-flex mx-2 flex-column" style="text-align: right; color: white;">
                    Hola, ${user.username} <a id="aCloseSession" href="#" style="color: gray;">Cerrar sesión</a>
                </div>`);
    }

    //Muestra el enlace para identificarse
    showIdentificationLink() {
        const userArea = document.getElementById('userArea');
        userArea.replaceChildren();
        userArea.insertAdjacentHTML('afterbegin', `<div class="account d-flex mx-2 flex-column">
                <a id="login" href="#login" style="color: gray;"><i class="bi bi-person-circle" aria-hidden="true"></i> Identificate</a>
            </div>`);
    }

    //Funcionalidad del enlace para identificarse
    bindIdentificationLink(handler) {
        const login = document.getElementById('login');
        login.addEventListener('click', (event) => {
            this[EXCECUTE_HANDLER](handler, [], 'main', { action: 'login' }, '#login', event);
        });
    }

    //Funcionalidad del enlace para cerrar sesión
    bindCloseSession(handler) {
        document.getElementById('aCloseSession').addEventListener('click', (event) => {
            handler();
            event.preventDefault();
        });
    }

    //Eliminar el menú de administración
    removeAdminMenu() {
        const adminMenu = document.getElementById('adminNav');
        if (adminMenu) adminMenu.remove();
    }

    //Guardar la cookie del usuario
    setUserCookie(user) {
        setCookie('activeUser', user.username, 1);
    }

    //Eliminar la cookie del usuario
    deleteUserCookie() {
        setCookie('activeUser', '', 0);
    }



    // LOCAL STORAGE PARA VEHÍCULOS FAVORITOS

    //Función que muestra la opción de menú para consultar los vehículos favoritos
    showFavoriteVehiclesNav() {
        let html = `<li class="nav-item" id="favoritesNav">
                            <a id="favorites" class="nav-link" href="#">Favoritos</a>
                        </li>`;
        const nav = document.getElementById('navList');
        nav.insertAdjacentHTML("beforeend", html);
    }

    removeFavoriteVehiclesNav() {
        const favNav = document.getElementById('favoritesNav');
        if (favNav) favNav.remove();
    }

    //Añadir funcionalidad del enlace de Favoritos
    bindFavoriteVehicles(handler) {
        const favorites = document.getElementById('favorites');
        favorites.addEventListener('click', (event) => {
            this[EXCECUTE_HANDLER](
                handler,
                [],
                '#favorites',
                { action: 'favorites' },
                '#favorites',
                event,
            );
        });
    }

    //Mostrar los vehículos favoritos en el main
    showFavoriteVehiclesMain(vehicles) {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        //Creo elemento div para la categoría
        const container = document.createElement('div');
        container.id = 'favorite-vehicles-list';
        container.classList.add('container', 'text-center');
        container.insertAdjacentHTML('afterbegin', `<h1 class="display-3 text-center justify-content-center align-items-center">VEHÍCULOS FAVORITOS</h1><br>
            <div class="row"></div>`);

        //si no hay vehículos favoritos, se muestra un mensaje
        if (vehicles.length === 0) {
            container.querySelector('.row').insertAdjacentHTML('beforeend', `<div class="col-md-12 text-center"><h3>No hay vehículos favoritos</h3></div>`);
        } else {
            //Bucle para mostrar todos los vehículos
            for (const veh of vehicles) {
                const div = document.createElement('div');
                div.classList.add('col-md-4', 'text-center');
                div.insertAdjacentHTML('beforeend', `
                    <a href="#favorite-vehicles" data-type="${veh.license}">
                        <div class="veh-list-image">
                            <img alt="${veh.brand} ${veh.model}" src="${veh.image}" class="imagenVehiculosCategoria mx-auto d-block"/>
                        </div>
                        <div class="veh-list-name text-center">
                            <h5>${veh.brand} ${veh.model}</h5>
                        </div>
                    </a>
                    <button class="btn btn-outline-danger btn-sm mt-2 mb-2 remove-favorite-button" data-vehicle="${veh.license}">
                        Eliminar de favoritos
                    </button>`);
                container.querySelector('.row').append(div);
            }
        }
        //se añade al main el contenedor
        this.main.append(container);
    }

    //Funcionalidad de los enlaces de los vehículos favoritos
    bindFavoriteVehiclesList(handler) {
        //Función que añade el evento Listen a cada enlace de los vehículos del main al verlos en la categoría
        const vehicleList = document.getElementById('favorite-vehicles-list');
        const links = vehicleList.querySelectorAll('a');
        for (const link of links) {
            link.addEventListener('click', (event) => {
                const vehicle = { ...event.currentTarget.dataset };
                this[EXCECUTE_HANDLER](
                    handler,
                    [vehicle],
                    '#favorite-vehicles-list',
                    { action: 'favoriteVehiclesList', vehicle },
                    '#favorite-vehicles-list',
                    event,
                );
            });
        }
    }



    // Devolver el almacenamiento del localStorage
    getFavoriteVehiclesLicense(user) {
        if (!user) return [];

        try {
            let favorites = JSON.parse(localStorage.getItem(`favoriteVehicles_${user.username}`)) || [];
            return favorites;
        } catch (error) {
            console.error('Error al recuperar los vehículos favoritos:', error);
            return [];
        }

    }

    //Añadir un vehículo a favoritos
    addFavoriteVehicle(license, user) {
        if (!user) {
            alert('Debe estar logueado para añadir a favoritos');
            return;
        }

        //Recupero los favoritos si existen
        let favorites = JSON.parse(localStorage.getItem(`favoriteVehicles_${user.username}`)) || [];

        if (favorites.includes(license)) {
            alert(`El vehículo con matrícula ${license} ya está en favoritos`);
            return;
        }

        favorites.push(license);
        localStorage.setItem(`favoriteVehicles_${user.username}`, JSON.stringify(favorites));
        alert(`Vehículo con matrícula ${license} añadido a favoritos`);
    }

    //Eliminar un vehículo de favoritos
    removeFavoriteVehicle(license, user) {
        debugger;
        if (!user) {
            alert('Debe estar logueado para eliminar de favoritos');
            return;
        }

        //Recupero los favoritos
        let favorites = JSON.parse(localStorage.getItem(`favoriteVehicles_${user.username}`)) || [];

        if (!favorites.includes(license)) {
            alert(`El vehículo con matrícula ${license} no está en favoritos`);
            return;
        }

        favorites = favorites.filter(fav => fav !== license);

        //Actualizo el localStorage
        localStorage.setItem(`favoriteVehicles_${user.username}`, JSON.stringify(favorites));
        alert(`Vehículo con matrícula ${license} eliminado de favoritos`);
    }

    //Funcionalidad del botón de añadir a favoritos
    bindAddFavoriteVehicle(handler) {
        const bAddFavorite = document.getElementById('b-addFavorite');
        bAddFavorite.addEventListener('click', (event) => {
            const license = event.target.dataset.vehicle;
            this[EXCECUTE_HANDLER](
                handler,
                [license],
                '#addFavorite',
                { action: 'favorites', license },
                '#addFavorite',
                event,
            );
        })
    }

    //Funcionalidad del botón de eliminar de favoritos
    bindRemoveFavoriteVehicle(handler) {
        const buttons = document.querySelectorAll('.remove-favorite-button');
        buttons.forEach(button => {
            button.addEventListener('click', (event) => {
                const license = event.target.dataset.vehicle;
                this[EXCECUTE_HANDLER](
                    handler,
                    [license],
                    '#favorite-vehicles-list-remove',
                    { action: 'favorites', license },
                    '#favorite-vehicles-list-remove',
                    event,
                );
            })
        })
    }


    // ---------------PETICIONES ASÍNCRONAS----------------

    //BACKUP
    //Método bind del botón Backup
    bindBackup(handler) {
        document.getElementById('backupBtn').addEventListener('click', (event) => {
            handler();
            event.preventDefault();
        })
    }

    //Vista
    showBackup() {
        //Borro todo el contenido del main
        this.main.replaceChildren();
        //Creo el botón para hacer el backup
        let html = `<div class='container-fluid bg-secondary p-5 text-dark bg-opacity-50 text-center'>
                        <button class='btn btn-primary btn-lg btn-block' id='backupBtn'>Generar Backup</button>
                        <div class='text-center' id='backupMessage'></div>
                    </div>`;
        this.main.innerHTML = html;
    }

    
}

export default RentalManagerView;