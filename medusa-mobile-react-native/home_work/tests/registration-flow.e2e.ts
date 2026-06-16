import { launchFreshApp } from '../helpers/app';
import { TabBar } from '../components/TabBar';
import { ProfilePage } from '../pages/ProfilePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { createNewCustomer } from '../data/users';

describe('Registration flow', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  it('registers a new user and shows the profile email', async () => {
    const newUser = createNewCustomer();

    await TabBar.goToProfile();
    await ProfilePage.goToLogin();
    await LoginPage.waitForLoaded();
    await LoginPage.goToRegister();
    await RegisterPage.waitForLoaded();
    
    await RegisterPage.register(
      newUser.firstName,
      newUser.lastName,
      newUser.email,
      newUser.password
    );

    await ProfilePage.waitForLoaded();
    await ProfilePage.expectEmail(newUser.email);
  });
});
