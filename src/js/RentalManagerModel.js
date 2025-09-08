//Importación de objetos de Objects.js
import {
    Vehicle, Car, Van, Bike, Customer, Category,
    Rental, Location, Coordinate
} from './entities/Objects.js';

import {
    BaseException,
    InvalidAccessConstructorException, EmptyValueException,
    LicenseException, IsRentedException,
    PriceException, PassengersException,
    EngineException, PayloadException,
    LocationException, IDException,
    VehicleException, CustomerException,
    IsFinishedException, DateRentalException
} from './exceptions.js';

//Excepciones de RentalManager
class ManagerException extends BaseException {
    constructor(message = 'Error: Manager Exception.', fileName, lineNumber) {
        super(message, fileName, lineNumber);
        this.name = 'ManagerException';
    }
}

//Excepcion en caso de no ser el objeto requerido
class ObjectManagerException extends ManagerException {
    constructor(param, className, fileName, lineNumber) {
        super(`Error: The ${param} is not a ${className}`, fileName, lineNumber);
        this.param = param;
        this.param = className;
        this.name = 'ObjectManagerException';
    }
}

//Excepción en caso de existir la categoría que se intenta añadir
class CategoryExistsException extends ManagerException {
    constructor(category, fileName, lineNumber) {
        super(`Error: The ${category.title} already exists in the manager.`, fileName, lineNumber);
        this.category = category;
        this.name = 'CategoryExistsException';
    }
}


//Excepción en caso de no existir la categoría que se intenta borrar
class CategoryNotExistsException extends ManagerException {
    constructor(category, fileName, lineNumber) {
        super(`Error: The ${category.title} doesn't exist in the manager.`, fileName, lineNumber);
        this.category = category;
        this.name = 'CategoryNotExistsException';
    }
}

//Excepción en caso de existir la localización que se intenta añadir
class LocationExistsException extends ManagerException {
    constructor(location, fileName, lineNumber) {
        super(`Error: The ${location.name} already exists in the manager.`, fileName, lineNumber);
        this.location = location;
        this.name = 'LocationExistsException';
    }
}

//Excepción en caso de no existir la localización que se intenta borrar
class LocationNotExistsException extends ManagerException {
    constructor(location, fileName, lineNumber) {
        super(`Error: The ${location.name} doesn't exist in the manager.`, fileName, lineNumber);
        this.location = location;
        this.name = 'LocationNotExistsException';
    }
}

//Excepción en caso de existir el vehículo que se intenta añadir
class VehicleExistsException extends ManagerException {
    constructor(vehicle, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} already exists in the manager.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.name = 'VehicleExistsException';
    }
}

//Excepción en caso de no existir el vehiculo que se intenta borrar
class VehicleNotExistsException extends ManagerException {
    constructor(vehicle, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} doesn't exist in the manager.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.name = 'VehicleNotExistsException';
    }
}

//Excepción en caso de existir el cliente que se intenta añadir
class CustomerExistsException extends ManagerException {
    constructor(customer, fileName, lineNumber) {
        super(`Error: The customer with id ${customer.id} already exists in the manager.`, fileName, lineNumber);
        this.customer = customer;
        this.name = 'CustomerExistsException';
    }
}

//Excepción en caso de no existir el cliente que se intenta borrar
class CustomerNotExistsException extends ManagerException {
    constructor(vehicle, fileName, lineNumber) {
        super(`Error: The vehicle with id ${vehicle.id} doesn't exist in the manager.`, fileName, lineNumber);
        this.customer = customer;
        this.name = 'CustomerNotExistsException';
    }
}

//Excepción en caso de querer borrar un cliente con un rental sin acabar
class ActiveRentalException extends ManagerException {
    constructor(customer, fileName, lineNumber) {
        super(`Error: The customer with id ${customer.id} have an active rental in the manager.`, fileName, lineNumber);
        this.customer = customer;
        this.name = 'ActiveRentalException';
    }
}

//Excepción en caso de querer meter un rental con un vehículo ya alquilado
class CarActiveRentalException extends ManagerException {
    constructor(vehicle, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} have an active rental in the manager.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.name = 'CarActiveRentalException';
    }
}


//Excepción en caso de querer meter un vehiculo en una categoría ya añadido
class VehicleInCategoryException extends ManagerException {
    constructor(vehicle, category, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} is in category ${category.name} yet.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.category = category;
        this.name = 'VehicleInCategoryException';
    }
}
//Excepción en caso de querer borrar un vehiculo de una categoría en la que no está
class VehicleNotInCategoryException extends ManagerException {
    constructor(vehicle, category, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} isn't in category ${category.name}.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.category = category;
        this.name = 'VehicleNotInCategoryException';
    }
}
//Excepción en caso de querer borrar un vehiculo de una localización en la que no está
class VehicleNotInLocationException extends ManagerException {
    constructor(vehicle, location, fileName, lineNumber) {
        super(`Error: The vehicle with license ${vehicle.license} isn't in location ${location.name}.`, fileName, lineNumber);
        this.vehicle = vehicle;
        this.location = location;
        this.name = 'VehicleNotInLocationException';
    }
}

//Excepción en caso de que un número sea erróneo
class NumberException extends ManagerException {
    constructor(number, fileName, lineNumber) {
        super(`Error: The parameter ${number} must be a positive number.`, fileName, lineNumber);
        this.number = number;
        this.name = 'NumberException';
    }
}

class RentalNotExistsException extends ManagerException {
    constructor(rental, fileName, lineNumber) {
        super(`Error: The rental with id ${rental.id} doesn't exist in the manager.`, fileName, lineNumber);
        this.rental = rental;
        this.name = 'RentalNotExistsException';
    }
}

//Estructura Singleton
const RentalManager = (function () {
    let instantiated;

    class RentalManager {
        //Arrays para los diferentes objetos
        #categories = new Map();
        #locations = new Map();
        #vehicles = new Map();
        #customers = new Map();
        #rentals = new Map();

        #idRentalCounter = 1;

        constructor() {
            if (!new.target) throw new InvalidAccessConstructorException();

            //Iteradores de las diferentes propiedades
            Object.defineProperty(this, 'categories', {
                enumerable: true,
                get() {
                    const values = this.#categories.values();
                    return {
                        *[Symbol.iterator]() {
                            for (const storedCategory of values) {
                                yield storedCategory.category;
                            }
                        },
                    };
                },
            });

            Object.defineProperty(this, 'locations', {
                enumerable: true,
                get() {
                    const values = this.#locations.values();
                    return {
                        *[Symbol.iterator]() {
                            for (const storedLocation of values) {
                                yield storedLocation.location;
                            }
                        },
                    };
                },
            });

            Object.defineProperty(this, 'vehicles', {
                enumerable: true,
                get() {
                    const values = this.#vehicles.values();
                    return {
                        *[Symbol.iterator]() {
                            for (const storedVehicle of values) {
                                yield storedVehicle;
                            }
                        },
                    };
                },
            });

            Object.defineProperty(this, 'customers', {
                enumerable: true,
                get() {
                    const values = this.#customers.values();
                    return {
                        *[Symbol.iterator]() {
                            for (const storedCustomer of values) {
                                yield storedCustomer.customer;
                            }
                        },
                    };
                },
            });

            Object.defineProperty(this, 'rentals', {
                enumerable: true,
                get() {
                    const values = this.#rentals.values();
                    return {
                        *[Symbol.iterator]() {
                            for (const storedRental of values) {
                                yield storedRental;
                            }
                        },
                    };
                },
            });
        }

        //Método addCategory para añadir una nueva categoría
        addCategory(category) {
            if (!(category instanceof Category)) {
                throw new ObjectManagerException('category', 'Category');
            }
            let name = category.name;
            if (!this.#categories.has(name)) {
                this.#categories.set(name, {
                    category,
                    vehicles: new Map(),
                });
            } else {
                throw new CategoryExistsException(category);
            }
            return this;
        }

        //Método para borrar categoría
        removeCategory(category) {
            if (!(category instanceof Category)) {
                throw new ObjectManagerException('category', 'Category');
            }
            let name = category.name;
            if (this.#categories.has(name)) {
                this.#categories.delete(name);
            } else {
                throw new CategoryNotExistsException(category);
            }
            return this;
        }

        //Método addLocation para añadir una nueva localización
        addLocation(location) {
            if (!(location instanceof Location)) {
                throw new ObjectManagerException('location', 'Location');
            }
            let name = location.name;
            if (!this.#locations.has(name)) {
                this.#locations.set(name, {
                    location,
                    vehicles: new Map(),
                });
            } else {
                throw new LocationExistsException(location);
            }
            return this;
        }

        //Método removeLocation para añadir una nueva localización
        removeLocation(location) {
            if (!(location instanceof Location)) {
                throw new ObjectManagerException('location', 'Location');
            }
            let name = location.name;
            if (this.#locations.has(name)) {
                this.#locations.delete(name);
            } else {
                throw new LocationNotExistsException(location);
            }

            return this;
        }

        //Método addVehicle para añadir un nuevo vehículo
        addVehicle(vehicle) {
            if (!(vehicle instanceof Vehicle)) {
                throw new ObjectManagerException('vehicle', 'Vehicle');
            }
            let license = vehicle.license;
            if (!this.#vehicles.has(license)) {
                this.#vehicles.set(license, vehicle);
                //this.#vehicles.set(license, {vehicle});
            } else {
                throw new VehicleExistsException(vehicle);
            }

            return this;
        }

        //Método removeVehicle para borrar un vehículo
        removeVehicle(vehicle) {
            if (!(vehicle instanceof Vehicle)) {
                throw new ObjectManagerException('vehicle', 'Vehicle');
            }
            let license = vehicle.license;
            if (this.#vehicles.has(license)) {
                for (const rental of this.#rentals.values()) {
                    let rentedVehicle = rental.vehicle;
                    let rentedLicense = rentedVehicle.license;
                    if (rentedLicense === license) {
                        if (rental.isFinished === false) {
                            throw new CarActiveRentalException(vehicle);
                        }
                    }
                }

                //Se elimina el vehículo de las categorías y localización (añadido en tarea 6)
                let categories = this.getCategoriesFromVehicle(vehicle);
                let location = this.getLocationFromVehicle(vehicle);
                this.deassignCategoryToVehicle(vehicle, ...categories);
                this.deassignLocationToVehicle(vehicle, location);

                //Se elimina el vehículo
                this.#vehicles.delete(license);
            } else {
                throw new VehicleNotExistsException(vehicle);
            }
            return this;
        }

        //Método addCustomer para añadir un nuevo vehículo
        addCustomer(customer) {
            if (!(customer instanceof Customer)) {
                throw new ObjectManagerException('customer', 'Customer');
            }
            if (!this.#customers.has(customer.id)) {
                this.#customers.set(customer.id, {
                    customer,
                    rental: new Map(),
                });
            } else {
                throw new CustomerExistsException(customer);
            }
            return this;
        }

        //Método removeVehicle para borrar un vehículo
        removeCustomer(customer) {
            if (!(customer instanceof Customer)) {
                throw new ObjectManagerException('customer', 'Customer');
            }
            let id = customer.id;
            if (this.#customers.has(id)) {
                const customerData = this.#customers.get(id);
                for (const rentalData of customerData.rental.values()) {
                    if (!rentalData.isFinished) {
                        throw new ActiveRentalException(customerData.customer);
                    }
                }
                this.#customers.delete(id);

            } else {
                throw new CustomerNotExistsException(customer);
            }
            return this;
        }

        //Método para asignar un vehículo a una o más categorías
        assignCategoryToVehicle(vehicle, ...categories) {
            if (!vehicle) throw new EmptyValueException('vehicle');
            if (!categories) throw new EmptyValueException('category');

            if (!this.#vehicles.has(vehicle.license)) {
                this.addVehicle(vehicle);
            }

            //Bucle que recorre las categorías pasadas por parámetro
            for (const category of categories) {
                //Si no existe la categoría se crea
                if (!this.#categories.has(category.name)) {
                    this.addCategory(category);
                }
                const storedCategory = this.#categories.get(category.name);
                //Si no está el vehiculo en la categoría se añade, si está, salta una excepción
                if (!storedCategory.vehicles.has(vehicle.license)) {
                    storedCategory.vehicles.set(vehicle.license, vehicle);
                } else {
                    throw new VehicleInCategoryException(vehicle, category);
                }
            }
            return { vehicle, categories };
        }

        //Método para desasignar un vehículo a una o más categorías
        deassignCategoryToVehicle(vehicle, ...categories) {
            if (!vehicle) throw new EmptyValueException('vehicle');
            if (!categories) throw new EmptyValueException('category');

            if (!this.#vehicles.has(vehicle.license)) {
                throw new VehicleNotExistsException(vehicle);
            }

            //Bucle que recorre las categorías pasadas por parámetro
            for (const category of categories) {
                try {
                    //Saltará esta excepción si la de la iteración no existe
                    if (!this.#categories.has(category.name)) {
                        throw new CategoryNotExistsException(category);
                    }
                    //Si está, se pasan los datos de la categoría a storedCategory
                    const storedCategory = this.#categories.get(category.name);
                    //Si está el vehiculo se borrará de la categoría en cuestión
                    //si no está, salta excepción
                    if (storedCategory.vehicles.has(vehicle.license)) {
                        storedCategory.vehicles.delete(vehicle.license);
                    } else {
                        throw new VehicleNotInCategoryException(vehicle, category);
                    }
                } catch (error) {

                }
            }
            return { vehicle, categories };
        }

        //Método para asignar un vehículo a una localización
        assignLocationToVehicle(vehicle, location) {
            if (!vehicle) throw new EmptyValueException('vehicle');
            if (!location) throw new EmptyValueException('location');

            //Si no existe algún argumento, se añade al sistema
            if (!this.#vehicles.has(vehicle.license)) {
                this.addVehicle(vehicle);
            }
            if (!this.#locations.has(location.name)) {
                this.addLocation(location);
            }

            //Se busca en cada localización si estuviera el vehículo en otra y se borra
            for (const location of this.#locations.values()) {
                if (location.vehicles.has(vehicle.license)) {
                    location.vehicles.delete(vehicle.license);
                }
            }

            //Se trae los datos de la localización y si no está ya el vehículo, que no debería, se añade
            const storedLocation = this.#locations.get(location.name);
            if (!storedLocation.vehicles.has(vehicle.license)) {
                storedLocation.vehicles.set(vehicle.license, vehicle);
            }

            return { vehicle, location };
        }

        //Método para desasignar un vehículo de una localización
        deassignLocationToVehicle(vehicle, location) {
            if (!vehicle) throw new EmptyValueException('vehicle');
            if (!location) throw new EmptyValueException('location');

            //Si no existe alguno de los argumentos salta error.
            if (!this.#vehicles.has(vehicle.license)) throw new VehicleNotExistsException(vehicle);

            if (!this.#locations.has(location.name)) throw new LocationNotExistsException(location);

            //Se busca la localización del argumento y se borra el vehiculo de ella si está
            const storedLocation = this.#locations.get(location.name);
            if (storedLocation.vehicles.has(vehicle.license)) {
                storedLocation.vehicles.delete(vehicle.license);
            } else {
                throw new VehicleNotInLocationException(vehicle, location);
            }

            return { vehicle, location };
        }

        //Devuelve iterados con los vehículos de una categoría
        getVehiclesInCategory(category, orderFunction) {
            //Primero se comprueba que el parámetro category no esté vacío
            if (!category) throw new EmptyValueException('category');

            //Se comprueba si es instancia del objeto adecuado
            if (!(category instanceof Category)) throw new ObjectManagerException('category', 'Category');

            //Se comprueba si esa categoría está
            if (!this.#categories.has(category.name)) throw new CategoryNotExistsException(category);

            //Obtengo los valores del map vehicles de la categoria
            const vehiclesMap = this.#categories.get(category.name).vehicles;
            //Los paso a un array
            let vehicles = Array.from(vehiclesMap.values());

            //Se ordena si se especifica el parámetro order
            if (typeof orderFunction === 'function') {
                vehicles.sort(orderFunction);
            }

            return vehicles[Symbol.iterator]();
        }

        //Devuelve iterador con los vehiculos de una ubicación
        getVehiclesInLocation(location, orderFunction) {
            //Primero se comprueba que el parámetro location no esté vacío
            if (!location) throw new EmptyValueException('location');

            //Se comprueba si es instancia del objeto adecuado
            if (!(location instanceof Location)) throw new ObjectManagerException('location', 'Location');

            //Se comprueba si esa localización está
            if (!this.#locations.has(location.name)) throw new LocationNotExistsException(location);

            //Obtengo los valores del map vehicles de la categoria
            const vehiclesMap = this.#locations.get(location.name).vehicles;

            //Los paso a un array
            let vehicles = Array.from(vehiclesMap.values());

            //Se ordena si se especifica el parámetro order
            if (typeof orderFunction === 'function') {
                vehicles.sort(orderFunction);
            }

            return vehicles[Symbol.iterator]();
        }

        getLocationFromVehicle(vehicle) {
            if (!vehicle) throw new EmptyValueException('vehicle');

            if (!(vehicle instanceof Vehicle)) throw new ObjectManagerException('vehicle', 'Vehicle');

            if (!this.#vehicles.has(vehicle.license)) throw new VehicleNotExistsException(vehicle);

            let vehicleLocation = null;
            for (const location of this.#locations.values()) {
                if (location.vehicles.has(vehicle.license)) {
                    vehicleLocation = location.location;
                }
            }
            return vehicleLocation;
        }

        getCategoriesFromVehicle(vehicle) {
            if (!vehicle) throw new EmptyValueException('vehicle');

            if (!(vehicle instanceof Vehicle)) throw new ObjectManagerException('vehicle', 'Vehicle');

            if (!this.#vehicles.has(vehicle.license)) throw new VehicleNotExistsException(vehicle);

            let categories = [];

            for (const category of this.#categories.values()) {
                if (category.vehicles.has(vehicle.license)) {
                    categories.push(category.category);
                }
            }

            return categories;
        }

        //Entiendo que lo que se quiere es filtrar por alguna característica de los vehículos
        findVehicles(filterFunction, orderFunction) {
            //Primero compruebo que no está vacía la función que actuará como filtro
            if (!filterFunction) throw new EmptyValueException('filterFunction');

            //Compruebo que es realmente una función para seguir con el proceso
            if (typeof filterFunction !== 'function') {
                throw new TypeError('El primer argumento debe ser una función');
            }

            //Creo un array con los valores de vehicles
            let vehiclesArray = Array.from(this.#vehicles.values());

            //Se filtran
            vehiclesArray = vehiclesArray.filter(filterFunction);

            //Si hay una función para el orden, se aplica
            if (typeof orderFunction === 'function') {
                vehiclesArray.sort(orderFunction);
            }

            //Se devuelve el iterador del array filtrado
            return vehiclesArray[Symbol.iterator]();
        }

        //Obtiene iterador de rentals con un criterio
        getRentals(filterFunction, orderFunction) {
            //Primero compruebo que no está vacía la función que actuará como filtro
            if (!filterFunction) throw new EmptyValueException('filterFunction');


            //Compruebo que es realmente una función para seguir con el proceso
            if (typeof filterFunction !== 'function') {
                throw new TypeError('El primer argumento debe ser una función');
            }

            //Creo un array con los valores de vehicles
            let rentalsArray = Array.from(this.#rentals.values());

            //Se filtran
            rentalsArray = rentalsArray.filter(filterFunction);

            //Si hay una función para el orden, se aplica
            if (typeof orderFunction === 'function') {
                rentalsArray.sort(orderFunction);
            }

            return rentalsArray[Symbol.iterator]();
        }

        //Método para filtrar vehículos de una categoría
        filterVehiclesInCategory(category, filterFunction, orderFunction) {
            //Comprobar si se aportan los parámetros necesarios
            if (!category) throw new EmptyValueException('category');
            if (!filterFunction) throw new EmptyValueException('filterFunction');

            //Comprobar que la categoría está registrada y sea del tipo correcto
            if (!(category instanceof Category)) throw new ObjectManagerException('category', 'Category');
            if (!(this.#categories.has(category.name))) throw new CategoryNotExistsException(category);

            //Comprobar que el parametro filterFunction es una función
            if (typeof filterFunction !== 'function') throw new TypeError('El segundo argumento debe ser una función');

            //Filtrar por la función proporcionada
            //Obtengo los valores del map vehicles de la categoria
            const vehiclesMap = this.#categories.get(category.name).vehicles;
            //Los paso a un array
            let vehiclesArray = Array.from(vehiclesMap.values());
            vehiclesArray = vehiclesArray.filter(filterFunction);

            //Se ordena si se especifica el parámetro order
            if (typeof orderFunction === 'function') {
                vehiclesArray.sort(orderFunction);
            }

            return vehiclesArray[Symbol.iterator]();
        }

        //Método para filtrar vehículos de una localización
        filterVehiclesInLocation(location, filterFunction, orderFunction) {
            //Comprobar si se aportan los parámetros necesarios
            if (!location) throw new EmptyValueException('location');
            if (!filterFunction) throw new EmptyValueException('filterFunction');

            //Comprobar que la localización está registrada y sea del tipo correcto
            if (!(location instanceof Location)) throw new ObjectManagerException('location', 'Location');
            if (!(this.#locations.has(location.name))) throw new LocationNotExistsException(location);

            //Comprobar que el parametro filterFunction es una función
            if (typeof filterFunction !== 'function') throw new TypeError('El segundo argumento debe ser una función');

            //Filtrar por la función proporcionada
            //Obtengo los valores del map vehicles de la categoria
            const vehiclesMap = this.#locations.get(location.name).vehicles;
            //Los paso a un array
            let vehiclesArray = Array.from(vehiclesMap.values());
            vehiclesArray = vehiclesArray.filter(filterFunction);

            //Se ordena si se especifica el parámetro order
            if (typeof orderFunction === 'function') {
                vehiclesArray.sort(orderFunction);
            }

            return vehiclesArray[Symbol.iterator]();
        }

        //Método para crear un vehículo
        createVehicle(license, brand, model, price) {
            let vehicle;
            if (this.#vehicles.has(license)) {
                vehicle = this.#vehicles.get(license);
            } else {
                vehicle = new Vehicle(license, brand, model, price);
            }
            return vehicle;
        }

        //Método para crear un vehículo Car (añadido en tarea 6)
        createCar(license, brand, model, price, passengers) {
            let car;
            if (this.#vehicles.has(license)) {
                car = this.#vehicles.get(license);
            } else {
                car = new Car(license, brand, model, price, passengers);
            }
            return car;
        }
        //Método para crear un vehículo Bike (añadido en tarea 6)
        createBike(license, brand, model, price, engine) {
            let bike;
            if (this.#vehicles.has(license)) {
                bike = this.#vehicles.get(license);
            } else {
                bike = new Bike(license, brand, model, price, engine);
            }
            return bike;
        }
        //Método para crear un vehículo Van (añadido en tarea 6)
        createVan(license, brand, model, price, payload) {
            let van;
            if (this.#vehicles.has(license)) {
                van = this.#vehicles.get(license);
            } else {
                van = new Van(license, brand, model, price, payload);
            }
            return van;
        }


        //Método para crear una localización
        createLocation(name, address) {
            let location;
            if (this.#locations.has(name)) {
                location = this.#locations.get(name).location;
            } else {
                location = new Location(name, address);
            }
            return location;
        }

        //Método para crear una coordenada
        createCoordinate(lat, lng){
            return new Coordinate(lat, lng);
        }

        //Método para crear un cliente
        createCustomer(id, name) {
            let customer;

            if (this.#customers.has(id)) {
                customer = this.#customers.get(id).customer;
            } else {
                customer = new Customer(id, name);
            }

            return customer;
        }

        //Método para crear una categoria
        createCategory(name) {
            let category;

            if (this.#categories.has(name)) {
                category = this.#categories.get(name).category;
            } else {
                category = new Category(name);
            }

            return category;
        }


        //Método para añadir rental al manager
        rentVehicle(vehicle, customer, date) {
            //Se comprueba que los valores no estén vacíos
            if (!vehicle) throw new EmptyValueException('vehicle');
            if (!customer) throw new EmptyValueException('customer');
            if (!date) throw new EmptyValueException('date');

            //Se comprueba que sean del tipo correcto
            if (!(vehicle instanceof Vehicle)) throw new ObjectManagerException('vehicle', 'Vehicle');
            if (!(customer instanceof Customer)) throw new ObjectManagerException('customer', 'Customer');
            if (!(date instanceof Date)) throw new DateRentalException();

            //Se comprueba que tanto vehicle como customer estén registrados
            if (!(this.#vehicles.has(vehicle.license))) throw new VehicleNotExistsException(vehicle);
            if (!(this.#customers.has(customer.id))) throw new CustomerNotExistsException(customer);

            if (this.#rentals.size > 0) {
                for (const rental of this.#rentals.values()) {
                    if (rental.vehicle.license === vehicle.license) {
                        if (rental.isFinished === false) {
                            throw new CarActiveRentalException(vehicle);
                        }
                    }
                }
            }

            let rental = new Rental(this.#idRentalCounter++, vehicle, customer, date);
            this.#rentals.set(rental.id, rental);

            const storedVehicle = this.#vehicles.get(vehicle.license);
            storedVehicle.isRented = true;

            let idCustomer = customer.id;
            const storedCustomer = this.#customers.get(idCustomer);
            storedCustomer.rental.set(rental.id, rental);

        }

        //Método para finalizar el alquiler
        returnVehicle(rental, days) {
            //Se comprueba que los valores no estén vacíos
            if (!rental) throw new EmptyValueException('rental');
            if (!days) throw new EmptyValueException('days');

            //Se comprueba que sean del tipo correcto
            if (!(rental instanceof Rental)) throw new ObjectManagerException('rental', 'Rental');
            if (!(typeof days === 'number') || days < 0) throw new NumberException(days);

            //Se comprueba que esté registrado el rental
            if (!this.#rentals.has(rental.id)) throw new RentalNotExistsException();

            let priceRental = -1;
            //Se recupera la información del manager de ese rental y se cambia el atributo isFinished
            for (const storedRental of this.#rentals.values()) {
                if (storedRental === rental) {
                    storedRental.isFinished = true;

                    //Se guarda la información del vehiculo de ese rental y se cambia el atributo isRented 
                    const storedVehicle = storedRental.vehicle;
                    storedVehicle.isRented = false;

                    //Se calcula el precio del rental y se guarda en éste
                    priceRental = storedVehicle.price * days;
                    storedRental.price = priceRental;
                }
            }

            return priceRental;
        }
    }


    function init() {
        const manager = new RentalManager();
        Object.freeze(manager);
        return manager;
    }

    return {
        getInstance() {
            if (!instantiated) {
                instantiated = init();
            }
            return instantiated;
        }
    };

}());

export {
    ManagerException, ObjectManagerException, CategoryExistsException,
    CategoryNotExistsException, LocationExistsException, LocationNotExistsException,
    CustomerExistsException, CustomerNotExistsException, VehicleExistsException, VehicleNotExistsException,
    ActiveRentalException, VehicleInCategoryException, VehicleNotInCategoryException, VehicleNotInLocationException,
    NumberException, RentalNotExistsException
};

export default RentalManager;
