import { launchFreshApp } from '../helpers/app';
import { testUsers } from '../data/users';
import { TabBar } from '../components/TabBar';
import { HomePage } from '../pages/HomePage';
import { ProfilePage } from '../pages/ProfilePage';
import { LoginPage } from '../pages/LoginPage';

describe('Auth flow', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  it('logs in with the existing customer and shows the profile email', async () => {
    const user = testUsers.existingCustomer;

    await HomePage.waitForLoaded();
    await TabBar.goToProfile();
    await ProfilePage.goToLogin();
    await LoginPage.login(user);
    await ProfilePage.waitForLoaded();
    await ProfilePage.expectEmail(user.email);
  });

  it('can logout successfully', async () => {
    const user = testUsers.existingCustomer;

    await HomePage.waitForLoaded();
    await TabBar.goToProfile();
    await ProfilePage.goToLogin();
    await LoginPage.login(user);
    await ProfilePage.waitForLoaded();
    
    await ProfilePage.logout();
    await ProfilePage.expectLoggedOut();
  });
});
