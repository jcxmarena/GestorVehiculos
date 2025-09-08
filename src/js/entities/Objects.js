//PUNTO 1. LISTADO DE OBJETOS
//He tenido  que poner los atributos con _nombre para evitar caer en recursividad en los set y get 
//Importación de las excepciones
import { BaseException,
    InvalidAccessConstructorException, EmptyValueException, 
    LicenseException, IsRentedException,
    PriceException, PassengersException,
    EngineException, PayloadException,
    LocationException, IDException,
    VehicleException, CustomerException,
    IsFinishedException, DateRentalException
} from '../exceptions.js';


//OBJETO VEHICLE

class Vehicle {
    //Constructor sólo con las propiedades obligatorias como parámetros y el resto en blanco o por defecto
    constructor(license, brand, model, price) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Primero se comprueba que ningún campo obligatorio esté vacío.
        if (!license) throw new EmptyValueException('license');
        if (!brand) throw new EmptyValueException('brand');
        if (!model) throw new EmptyValueException('model');
        if (!price) throw new EmptyValueException('price');

        //Se comprueba que la matrícula sea correcta
        if (licenseCorrect(license)) {
            this._license = license;
        } else {
            throw new LicenseException();
        }

        this._brand = brand;
        this._model = model;
        //Se comprueba que el precio sea correcto
        if (priceCorrect(price)) {
            this.price = price;
        } else {
            throw new PriceException();
        }
        this._description = "";
        this._image = "";
        this._isRented = false;
    }

    //getter y setter de las propiedades
    get license() {
        return this._license;
    }
    set license(newLicense) {
        if (licenseCorrect(newLicense)) {
            this._license = newLicense;
        } else {
            throw new LicenseException();
        }
    }

    get brand() {
        return this._brand;
    }
    set brand(newBrand) {
        this._brand = newBrand;
    }

    get model() {
        return this._model;
    }
    set model(newModel) {
        this._model = newModel;
    }

    get price() {
        return this._price;
    }
    set price(newPrice) {
        if (priceCorrect(newPrice)) {
            this._price = newPrice;
        } else {
            throw new PriceException();
        }
    }

    get description() {
        return this._description;
    }
    set description(newDescription) {
        this._description = newDescription;
    }

    get image() {
        return this._image;
    }
    set image(newImage) {
        this._image = newImage;
    }

    get isRented() {
        return this._isRented;
    }
    set isRented(newIsRented) {
        if (typeof (newIsRented) === "boolean") {
            this._isRented = newIsRented
        } else {
            throw new IsRentedException();
        }
    }

    //Método toString
    toString() {
        return `License: ${this._license}, description: ${this._description}, brand: ${this._brand}, 
        model: ${this._model}, price: ${this._price}, isRented ${this._isRented}, image: ${this._image}`
    }
}


//SUBCLASES DE VEHICLE

//Objeto Car (coche)
class Car extends Vehicle {
    //Constructor con propiedades obligatorias
    constructor(license, brand, model, price, passengers) {
        if(!new.target) throw new InvalidAccessConstructorException();
        super(license, brand, model, price);
        //Se comprueba que el valor passenger no esté vacío
        if (!passengers) throw new EmptyValueException('passengers');

        if (typeof passengers === "number" && passengers > 0) {
            this._passengers = passengers;
        } else {
            throw new PassengersException();
        }
    }

    //get y set
    get passengers() {
        return this._passengers;
    }
    set passengers(newPassengers) {
        if (typeof newPassengers === "number" && newPassengers > 0) {
            this._passengers = newPassengers;
        } else {
            throw new PassengersException();
        }
    }

    //Método toString
    toString() {
        return super.toString() + `, passengers: ${this._passengers}`;
    }
}

//Objeto Bike (moto)
class Bike extends Vehicle {
    constructor(license, brand, model, price, engine) {
        if(!new.target) throw new InvalidAccessConstructorException();
        super(license, brand, model, price);
        //Se comprueba que engine no esté vacío
        if (!engine) throw new EmptyValueException('engine');
        //atributo cilindrada en CC
        if (typeof engine === "number" && engine > 0) {
            this._engine = engine;
        } else {
            throw new EngineException();
        }

    }

    //get y set
    get engine() {
        return this._engine;
    }
    set engine(newEngine) {
        if (typeof newEngine === "number" && newEngine > 0) {
            this._engine = newEngine;
        } else {
            throw new EngineException();
        }
    }

    //Método toString
    toString() {
        return super.toString() + `, engine: ${this._engine}`;
    }
}

//Objeto Van (furgoneta)
class Van extends Vehicle {
    constructor(license, brand, model, price, payload) {
        if(!new.target) throw new InvalidAccessConstructorException();

        super(license, brand, model, price);
        //Se comprueba que payload no esté vacío
        if (!payload) throw new EmptyValueException('payload');

        //Atributo de carga útil de la furgoneta en KG
        if (typeof payload === "number" && payload > 0) {
            this._payload = payload;
        } else {
            throw new PayloadException();
        }

    }

    //get y set
    get payload() {
        return this._payload;
    }
    set payload(newPayload) {
        if (typeof newPayload === "number" && newPayload > 0) {
            this._payload = newPayload;
        } else {
            throw new PayloadException();
        }
    }

    //Método toString
    toString() {
        return super.toString() + `, payload: ${this._payload}`;
    }
}


//OBJETO CATEGORÍA

class Category {
    //Constructor cuyo parámetro es el atributo obligatorio
    constructor(name) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Se comprueba que el valor name no esté vacío
        if (!name) throw new EmptyValueException('name');

        this._name = name;
        this._description = "";
    }

    //getter y setter
    get name() {
        return this._name;
    }
    set name(newName) {
        this._name = newName;
    }

    get description() {
        return this._description;
    }
    set description(newDescription) {
        this._description = newDescription;
    }

    //Método toString
    toString() {
        return `Name: ${this._name}, description: ${this._description}`;
    }
}

//OBJETO LOCATION para la ubicación de las sedes del concesionario

class Location {
    constructor(name, address) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Se comprueba que los valores obligatorios no estén vacíos
        if (!name) throw new EmptyValueException('name');
        if (!address) throw new EmptyValueException('address');

        this._name = name;
        this._description = "";
        this._address = address;
        //El atributo location son coordenadas (objeto coordinate)
        this._location = "";
    }

    //getter y setter
    get name() {
        return this._name;
    }
    set name(newName) {
        this._name = newName;
    }

    get description() {
        return this._description;
    }
    set description(newDescription) {
        this._description = newDescription;
    }

    get address() {
        return this._address;
    }
    set address(newAddress) {
        this._address = newAddress;
    }

    get location() {
        return this._location;
    }
    set location(newLocation) {
        if (newLocation instanceof Coordinate) {
            this._location = newLocation;
        } else {
            throw new LocationException();
        }
    }

    //Método toString
    toString() {
        return `Name: ${this._name}, description: ${this._description}, address: ${this._address}, 
         location: ${this._location.toString()}`;
    }
}

//OBJETO CUSTOMER para los clientes

class Customer {
    constructor(id, name) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Se comprueba que los campos obligatorios no estén vacíos
        if (!id) throw new EmptyValueException('id');
        if (!name) throw new EmptyValueException('name');

        if (dniCorrect(id)) {
            this._id = id;
        } else {
            throw new IDException();
        }
        this._name = name;
    }

    //get y set
    get id() {
        return this._id;
    }
    set id(newId) {
        if (dniCorrect(newId)) {
            this._id = newId;
        } else {
            throw new IDException();
        }
    }

    get name() {
        return this._name;
    }
    set name(newName) {
        this._name = newName;
    }

    //Método toString
    toString() {
        return `ID: ${this._id}, name: ${this._name}`;
    }
}

//OBJETO COORDINATE para las cordenadas

class Coordinate {
    constructor(latitude, longitude) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Se comprueba que los campos obligatorios no estén vacíos
        if (!latitude) throw new EmptyValueException('latitude');
        if (!longitude) throw new EmptyValueException('longitude');

        this._latitude = latitude;
        this._longitude = longitude;
    }

    //get y set
    get latitude() {
        return this._latitude;
    }
    set latitude(newLatitude) {
        this._latitude = newLatitude;
    }

    get longitude() {
        return this._longitude;
    }
    set longitude(newLongitude) {
        this._longitude = newLongitude;
    }

    //Método toString
    toString() {
        return `Latitude: ${this._latitude}, longitude: ${this._longitude}`;
    }
}

//OBJETO RENTAL para representar el alquiler de un vehículo por un cliente

class Rental {
    //Variable estática para mantener el contador
    //static idCounter = 1;

    //Propiedad privada
    #id;

    constructor(id, vehicle, customer, startRental) {
        if(!new.target) throw new InvalidAccessConstructorException();
        //Se comprueba que los campos obligatorios no estén vacíos
        if (!vehicle) throw new EmptyValueException('vehicle');
        if (!customer) throw new EmptyValueException('customer');
        if (!startRental) throw new EmptyValueException('startRental');

        this.#id = id;
        
        if (vehicle instanceof Vehicle) {
            this._vehicle = vehicle;
        } else {
            throw new VehicleException();
        }
        if (customer instanceof Customer) {
            this._customer = customer;
        } else {
            throw new CustomerException();
        }
        if (startRental instanceof Date) {
            this._startRental = startRental;
        } else {
            throw new DateRentalException();
        }
        this._isFinished = false;
        this._price = 0;
    }

    //get y set
    get id() {
        return this.#id;
    }

    get vehicle() {
        return this._vehicle;
    }
    set vehicle(newVehicle) {
        if (newVehicle instanceof Vehicle) {
            this._vehicle = newVehicle;
        } else {
            throw new VehicleException();
        }
    }

    get customer() {
        return this._customer;
    }
    set customer(newCustomer) {
        if (newCustomer instanceof Customer) {
            this._customer = newCustomer;
        } else {
            throw new CustomerException();
        }
    }

    get startRental() {
        return this._startRental;
    }
    set startRental(newStartRental) {
        if (newStartRental instanceof Date) {
            this._startRental = newStartRental;
        } else {
            throw new DateRentalException();
        }

    }

    get isFinished() {
        return this._isFinished;
    }
    set isFinished(newIsFinished) {
        if (typeof (newIsFinished) === "boolean") {
            this._isFinished = newIsFinished;
        } else {
            throw new IsFinishedException();
        }
    }

    get price() {
        return this._price;
    }
    set price(newPrice) {
        if (priceCorrect(newPrice)) {
            this._price = newPrice;
        } else {
            throw new PriceException();
        }
    }

    //Método toString
    toString() {
        return `ID: ${this.#id}, Vehicle: (${this.vehicle}), customer: (${this.customer}), 
        startRental: ${this._startRental}, isFinished: ${this._isFinished}`;
    }
}

//Función que comprueba que el parámetro es un número
function priceCorrect(price){
    const priceRegex = /^\d+(\.\d{1,2})?$/;
    if(priceRegex.test(price)){
        return true;
    } else {
        return false;
    }
}

//Función que comprueba la matrícula de un vehículo
function licenseCorrect(license){
    const licenseRegex = /\d{4}[A-Z]{3}/;
    if(licenseRegex.test(license.toUpperCase())){
        return true;
    } else {
        return false;
    }
}

//Función que comprueba si el dni es correcto (sólo con los tipos de España)
function dniCorrect(dni){
    const dniRegex = /\d{8}[A-Z]{1}/;
    const cifRegex = /[A-Z]{1}\d{8}/;
    const nieRegex = /[X|Y|Z]{1}\d{7}[A-Z]{1}/;
    let dniMayus = dni.toUpperCase();
    if(dniRegex.test(dniMayus) || cifRegex.test(dniMayus) || nieRegex.test(dniMayus)){
        return true;
    } else {
        return false;
    }
}

export {
    Vehicle, Car, Van, Bike, Customer, Category, 
    Rental, Location, Coordinate
};