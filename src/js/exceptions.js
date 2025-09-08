//Excepción genérica respecto a los objetos
class BaseException extends Error {
    constructor(message) {
        super(message);
        this.name = "BaseException";
    }
}

//Excepción para error en la llamada al constructor
class InvalidAccessConstructorException extends BaseException {
    constructor(fileName, lineNumber) {
        super('Constructor can’t be called as a function.', fileName, lineNumber);
        this.name = 'InvalidAccessConstructorException';
    }
}

//Error en caso de algún campo obligatorio vacío
class EmptyValueException extends BaseException {
    constructor(param, fileName, lineNumber) {
        super(`Error: The parameter ${param} can't be empty.`, fileName, lineNumber);
        this.param = param;
        this.name = 'EmptyValueException';
    }
}

//Excepción si el campo license es erróneo
class LicenseException extends BaseException {
    constructor() {
        super("The license of the vehicle is wrong.");
        this.name = "LicenseException";
    }
}

//Excepción si el campo IsRented es erróneo
class IsRentedException extends BaseException {
    constructor() {
        super("The correct values of property IsRented are true or false.");
        this.name = "IsRentedException";
    }
}

//Excepción si el campo price es erróneo
class PriceException extends BaseException {
    constructor() {
        super("The price is wrong.");
        this.name = "PriceException";
    }
}

//Excepción si el campo Passengers es erróneo
class PassengersException extends BaseException {
    constructor() {
        super("The property 'passengers' must be a positive number.");
        this.name = "PassengersException";
    }
}

//Excepción si el campo engine es erróneo
class EngineException extends BaseException {
    constructor() {
        super("The property 'engine' must be a number.");
        this.name = "EngineException";
    }
}

//Excepción si el campo payload es erróneo
class PayloadException extends BaseException {
    constructor() {
        super("The property 'payload' must be a number.");
        this.name = "PayloadException";
    }
}

//Excepción si el campo location es erróneo
class LocationException extends BaseException {
    constructor() {
        super("The property 'location' must be a Coordinate object.");
        this.name = "LocationException";
    }
}

//Excepción si el campo id es erróneo
class IDException extends BaseException {
    constructor() {
        super("The property 'ID' must be a valid DNI/NIE/CIF.");
        this.name = "IDException";
    }
}

//Excepción si el campo vehicle es erróneo
class VehicleException extends BaseException {
    constructor() {
        super("The vehicle is not valid. (Instance of Vehicle or descendants");
        this.name = "VehicleException";
    }
}

//Excepción si el campo customer es erróneo
class CustomerException extends BaseException {
    constructor() {
        super("The customer is not valid. (Instance of Customer)");
        this.name = "CustomerException";
    }
}

//Excepción si el campo isFinished es erróneo
class IsFinishedException extends BaseException {
    constructor() {
        super("The property 'isFinished' is not valid. It must be true or false.");
        this.name = "IsFinishedException";
    }
}

//Excepción si el campo dateRental es erróneo
class DateRentalException extends BaseException {
    constructor() {
        super("The property 'dateRental' is not valid. It must be a date object.");
        this.name = "DateRentalException";
    }
}

export { BaseException,
    InvalidAccessConstructorException, EmptyValueException, 
    LicenseException, IsRentedException,
    PriceException, PassengersException,
    EngineException, PayloadException,
    LocationException, IDException,
    VehicleException, CustomerException,
    IsFinishedException, DateRentalException
};

