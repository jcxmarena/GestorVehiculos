function showFeedBack(input, valid, message) {
    const validClass = (valid) ? 'is-valid' : 'is-invalid';
    const messageDiv = (valid) ? input.parentElement.querySelector('div.valid-feedback') : input.parentElement.querySelector('div.invalid-feedback');
    for (const div of input.parentElement.getElementsByTagName('div')) {
        div.classList.remove('d-block');
    }
    messageDiv.classList.remove('d-none');
    messageDiv.classList.add('d-block');
    input.classList.remove('is-valid');
    input.classList.remove('is-invalid');
    input.classList.add(validClass);

    if (message) {
        messageDiv.innerHTML = message;
    }
}

function defaultCheckElement(event) {
    this.value = this.value.trim();
    if (!this.checkValidity()) {
        showFeedBack(this, false);
    } else {
        showFeedBack(this, true);
    }
}

function newVehicleValidation(handler) {
    const form = document.forms.fAddVehicle;
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (event) {
        let isValid = true;
        let firstInvalidElement = null;

        //Validar matrícula
        if (!this.ncLicense.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncLicense, false);
            firstInvalidElement = this.ncLicense;
        } else {
            showFeedBack(this.ncLicense, true);
        }

        // Validar marca
        if (!this.ncBrand.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncBrand, false);
            firstInvalidElement = this.ncBrand;
        } else {
            showFeedBack(this.ncBrand, true);
        }

        // Validar modelo
        if (!this.ncModel.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncModel, false);
            firstInvalidElement = this.ncModel;
        } else {
            showFeedBack(this.ncModel, true);
        }

        // Validar precio
        if (!this.ncPrice.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncPrice, false);
            firstInvalidElement = this.ncPrice;
        } else {
            showFeedBack(this.ncPrice, true);
        }

        // Validar categorías (checkboxes)
        const categoryCheckboxes = document.querySelectorAll('input[name="categories"]');
        const checkedCategories = Array.from(categoryCheckboxes).some(checkbox => checkbox.checked);
        const categoryError = document.getElementById('categoryError');

        if (!checkedCategories) {
            isValid = false;
            categoryError.style.display = 'block';
            if (!firstInvalidElement) firstInvalidElement = categoryCheckboxes[0];
        } else {
            categoryError.style.display = 'none';
        }

        //Validar localización, aunque está seleccionada ya una por defecto
        if (!this.ncLocation.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncLocation, false);
            firstInvalidElement = this.ncLocation;
        } else {
            showFeedBack(this.ncLocation, true);
        }

        //Validar descripción
        if (!this.ncDescription.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncDescription, false);
            firstInvalidElement = this.ncDescription;
        } else {
            showFeedBack(this.ncDescription, true);
        }

        // Validar imagen
        if (!this.ncImage.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncImage, false);
            firstInvalidElement = this.ncImage;
        } else {
            showFeedBack(this.ncImage, true);
        }

        // VALIDAR TIPO (radio buttons)
        const typeRadios = document.querySelectorAll('input[name="type"]');
        const selectedType = Array.from(typeRadios).find(radio => radio.checked);
        const typeInvalidFeedback = typeRadios[0].parentElement.parentElement.querySelector('.invalid-feedback');

        if (!selectedType) {
            isValid = false;
            typeRadios.forEach(radio => {
                radio.classList.add('is-invalid');
                radio.classList.remove('is-valid');
            });
            typeInvalidFeedback.style.display = 'block';
            if (!firstInvalidElement) firstInvalidElement = typeRadios[0];
        } else {
            typeRadios.forEach(radio => {
                radio.classList.remove('is-invalid');
                radio.classList.add('is-valid');
            });
            typeInvalidFeedback.style.display = 'none';
        }

        //Validar campo extra
        if (!this.extra.checkValidity()) {
            isValid = false;
            showFeedBack(this.extra, false);
            firstInvalidElement = this.extra;
        } else {
            showFeedBack(this.extra, true);
        }


        //Si no es valido algún campo se enfoca en el campo o uno de los campos erróneos
        if (!isValid) {
            firstInvalidElement.focus();
        } else {
            const categories = Array.from(document.querySelectorAll('input[name="categories"]:checked')).map(checkbox => checkbox.value);
            handler(
                this.ncLicense.value,
                this.ncBrand.value,
                this.ncModel.value,
                Number.parseFloat(this.ncPrice.value),
                this.ncLocation.value,
                this.ncDescription.value,
                this.ncImage.value,
                categories,
                this.type.value,
                Number.parseInt(this.extra.value)
            );
            //Resetear el formulario después de enviar los datos
            form.reset();

            //Enlace de prueba con coche https://www.alfaromeo.es/content/dam/alfa/cross/giulia/white-label-update/figurini/AR-GIULIA-MY24-580X344-TRIM-HP-SPRINT.png
        }

        event.preventDefault();
        event.stopPropagation();
    });

    form.addEventListener('reset', (function (event) {
        for (const div of this.querySelectorAll('div.valid-feedback, div.invalid-feedback')) {
            div.classList.remove('d-block');
            div.classList.add('d-none');
        }
        for (const input of this.querySelectorAll('input')) {
            input.classList.remove('is-valid');
            input.classList.remove('is-invalid');
        }
        this.ncLicense.focus();
    }));

    form.ncLicense.addEventListener('change', defaultCheckElement);
    form.ncBrand.addEventListener('change', defaultCheckElement);
    form.ncModel.addEventListener('change', defaultCheckElement);
    form.ncPrice.addEventListener('change', defaultCheckElement);
    form.ncLocation.addEventListener('change', defaultCheckElement);
    form.ncDescription.addEventListener('change', defaultCheckElement);
    form.ncImage.addEventListener('change', defaultCheckElement);
    form.type.addEventListener('change', defaultCheckElement);
}

function newLocationValidation(handler) {
    const form = document.forms.fAddLocation;
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (event) {
        let isValid = true;
        let firstInvalidElement = null;

        //Validar nombre
        if (!this.ncName.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncName, false);
            firstInvalidElement = this.ncName;
        } else {
            showFeedBack(this.ncName, true);
        }

        //Validar nombre
        if (!this.ncAddress.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncAddress, false);
            firstInvalidElement = this.ncAddress;
        } else {
            showFeedBack(this.ncAddress, true);
        }

        //Mapa
        if(!this.ncLatitude.value || !this.ncLongitude.value) {
            isValid = false;
            showFeedBack(this.ncLongitude, false);
            firstInvalidElement = this.ncLongitude;
        } else {
            showFeedBack(this.ncLongitude, true);
        }

        //Si no es valido algún campo se enfoca en el campo o uno de los campos erróneos
        if (!isValid) {
            firstInvalidElement.focus();
        } else {
            handler(
                this.ncName.value,
                this.ncAddress.value,
                this.ncLatitude.value,
                this.ncLongitude.value
            );
            //Resetear el formulario después de enviar los datos
            form.reset();
        }

        event.preventDefault();
        event.stopPropagation();
    });

    form.ncName.addEventListener('change', defaultCheckElement);
    form.ncAddress.addEventListener('change', defaultCheckElement);
}

function newCategoryValidation(handler) {
    const form = document.forms.fAddCategory;
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (event) {
        let isValid = true;
        let firstInvalidElement = null;

        //Validar nombre
        if (!this.ncName.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncName, false);
            firstInvalidElement = this.ncName;
        } else {
            showFeedBack(this.ncName, true);
        }

        //Validar nombre
        if (!this.ncDescription.checkValidity()) {
            isValid = false;
            showFeedBack(this.ncDescription, false);
            firstInvalidElement = this.ncDescription;
        } else {
            showFeedBack(this.ncDescription, true);
        }

        //Si no es valido algún campo se enfoca en el campo o uno de los campos erróneos
        if (!isValid) {
            firstInvalidElement.focus();
        } else {
            handler(
                this.ncName.value,
                this.ncDescription.value,
            );
            //Resetear el formulario después de enviar los datos
            form.reset();
        }

        event.preventDefault();
        event.stopPropagation();
    });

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
    }));

    form.ncName.addEventListener('change', defaultCheckElement);
    form.ncDescription.addEventListener('change', defaultCheckElement);
}


export { newVehicleValidation, newLocationValidation, newCategoryValidation };