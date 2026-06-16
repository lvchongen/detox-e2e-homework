import { launchAppWithExistingData, launchFreshApp } from '../helpers/app';
import { testUsers } from '../data/users';
import { createNewAddress } from '../data/addresses';
import { TabBar } from '../components/TabBar';
import { HomePage } from '../pages/HomePage';
import { ProfilePage } from '../pages/ProfilePage';
import { LoginPage } from '../pages/LoginPage';
import { AddressListPage } from '../pages/AddressListPage';
import { AddressFormPage } from '../pages/AddressFormPage';

describe('Address flow', () => {
  beforeAll(async () => {
    const user = testUsers.existingCustomer;

    await launchFreshApp();
    await HomePage.waitForLoaded();
    await TabBar.goToProfile();
    await ProfilePage.goToLogin();
    await LoginPage.login(user);
    await ProfilePage.waitForLoaded();
    await ProfilePage.expectEmail(user.email);
  });

  beforeEach(async () => {
    await launchAppWithExistingData();
  });

  const openAddresses = async () => {
    await HomePage.waitForLoaded();
    await TabBar.goToProfile();
    await ProfilePage.waitForLoaded();
    await ProfilePage.goToAddresses();
    await AddressListPage.waitForLoaded();
  };

  it('adds a new shipping address for an existing customer', async () => {
    const address = createNewAddress();

    await openAddresses();
    await AddressListPage.openAddAddress();
    await AddressFormPage.addAddress(address);
    await AddressListPage.expectAddressVisible(address.address1);
  });

  it('shows required field errors when adding an empty address', async () => {
    await openAddresses();
    await AddressListPage.openAddAddress();
    await AddressFormPage.submitEmptyForm();
    await AddressFormPage.expectRequiredFieldErrors();
  });

  it('edits an existing shipping address', async () => {
    const address = createNewAddress();
    const updatedAddress = {
      address1: `${address.address1} Updated`,
      city: 'Beijing',
      province: 'Beijing',
      postalCode: '100000',
      phone: '13900139000',
    };

    await openAddresses();
    await AddressListPage.openAddAddress();
    await AddressFormPage.addAddress(address);
    await AddressListPage.expectAddressVisible(address.address1);
    await AddressListPage.openEditAddressByText(address.address1);
    await AddressFormPage.updateAddress(updatedAddress);
    await AddressListPage.expectAddressVisible(updatedAddress.address1);
  });

  it('deletes an existing shipping address', async () => {
    const address = createNewAddress();

    await openAddresses();
    await AddressListPage.openAddAddress();
    await AddressFormPage.addAddress(address);
    await AddressListPage.expectAddressVisible(address.address1);
    await AddressListPage.deleteAddressByText(address.address1);
    await AddressListPage.expectAddressNotVisible(address.address1);
  });

  it('adds edits and deletes the same shipping address', async () => {
    const address = createNewAddress();
    const updatedAddress = {
      address1: `${address.address1} Updated`,
      city: 'Beijing',
      province: 'Beijing',
      postalCode: '100000',
      phone: '13900139000',
    };

    await openAddresses();
    await AddressListPage.openAddAddress();
    await AddressFormPage.addAddress(address);
    await AddressListPage.expectAddressVisible(address.address1);

    await AddressListPage.openEditAddressByText(address.address1);
    await AddressFormPage.updateAddress(updatedAddress);
    await AddressListPage.expectAddressVisible(updatedAddress.address1);

    await AddressListPage.deleteAddressByText(updatedAddress.address1);
    await AddressListPage.expectAddressNotVisible(updatedAddress.address1);
  });
});
