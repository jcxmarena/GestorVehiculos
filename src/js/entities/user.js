import { InvalidAccessConstructorException, EmptyValueException } from '../exceptions.js';

//Nueva clase User para representar a los usuarios y sus vehículos preferidos
class User {
    // Campos privados
    #username;

    #preferedVehicles = [];

    constructor(username) {
        if (!new.target) throw new InvalidAccessConstructorException();

        if (!username) throw new EmptyValueException('username');
        this.#username = username;

        Object.defineProperty(this, 'username', {
            enumerable: true,
            get() {
                return this.#username;
            },
        });

        Object.defineProperty(this, 'preferedVehicles', {
            enumerable: true,
            get() {
                return this.#preferedVehicles;
            },
            set(value) {
                if (!value) throw new EmptyValueException('preferedVehicles');
                this.#preferedVehicles.push(value);
            },
        });
    }
}

export { User };
