import RentalManagerApp from './RentalManagerApp.js';

const historyActions = {
    init: () => {
      RentalManagerApp.handleInit();
    },
    categoriesList: (event) => RentalManagerApp.handleVehiclesCategoryList(event.state.category),
    categoriesListInMenu: (event) => RentalManagerApp.handleVehiclesCategoryList(event.state.category),
    locationsList: (event) => RentalManagerApp.handleLocationsList(event.state.location),

    vehiclesListCategory: (event) => RentalManagerApp.handleVehiclesList(event.state.vehicle),
    vehiclesListLocation: (event) => RentalManagerApp.handleVehiclesList(event.state.vehicle),
    vehiclesListRandom: (event) => RentalManagerApp.handleVehiclesList(event.state.vehicle),

    favorites: (event) => RentalManagerApp.handleFavoriteVehicles(event.state.vehicle),
    favoriteVehiclesList: (event) => RentalManagerApp.handleFavoriteVehicles(event.state.vehicle),

    login: (event)=> RentalManagerApp.handleLoginForm(event.state.user),
    form: (event) => RentalManagerApp.handleAdministrationMenu(event.state.option),
    locationListVehicle: (event) => RentalManagerApp.handleLocationsList(event.state.location),
    categoryOfVehicle: (event) => RentalManagerApp.handleVehiclesCategoryList(event.state.category),
  };
  
  window.addEventListener('popstate', (event) => {
    if (event.state) {
      historyActions[event.state.action](event);
    }
  });
  
  history.replaceState({ action: 'init' }, null);