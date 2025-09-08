import RentalManagerView from './RentalManagerView.js';
import RentalManagerController from './RentalManagerController.js';
import RentalManager from './RentalManagerModel.js';
import AuthenticationService from './authentication.js';

const RentalManagerApp = new RentalManagerController(
    RentalManager.getInstance(), new RentalManagerView(), AuthenticationService.getInstance()
);

export default RentalManagerApp;