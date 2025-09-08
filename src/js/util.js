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

/* --------- Tarea 7 ---------------*/

function setCookie(cname, cvalue, exdays) {
    const d = new Date();
    d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
    const expires = `expires=${d.toUTCString()}`;
    document.cookie = `${cname}=${cvalue};${expires};path=/`;
  }
  
  function getCookie(cname) {
    const re = new RegExp(`(?:(?:^|.*;\\s*)${cname}\\s*\\=\\s*([^;]*).*$)|^.*$`);
    return document.cookie.replace(re, '$1');
  }
  
export { setCookie, getCookie };