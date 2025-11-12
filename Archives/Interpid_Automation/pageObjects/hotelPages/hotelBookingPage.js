import BasePage from '../base/basePage.js';

class HotelsBookingPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      firstName: "[id='p-first-name']",
      lastName: "[id='p-last-name']",
      email: "[id='p-email']",
      phone: "[id='p-phone']",
      address: "[id='p-address']",
      confirmBtn: '#booking',
      agreeTermsCheckbox: '#agreechb',
      bookingRef: "table thead.bg-light ~ tbody tr th:nth-child(2)",
      guestDetailsError: '.form-error, .ant-form-item-explain-error, .error-text, .invalid-feedback',
      invalidEmailError:'div#p-email-error',
      summaryHotelName: '.card-title.fw-bold.text-white',
      summaryCheckIn: "//li[span[text()='Checkin:']]",
      summaryCheckOut: "//li[span[text()='Checkout:']]",
      disabledConfirmBtn: 'button#booking[disabled]',
      summaryRoomType:'p.mt-2',
      summaryPrice: "//li[span[text()='Room Price:']]",
      summaryAdults: "//li[span[text()='Adults:']]",
      summaryChildren: "//li[span[text()='Childs:']]",
      summaryRoomsQnt: "//li[span[text()='Rooms Quantity:']]",
      summaryExcludedTaxes: "//li[span[text()='Excluded Taxes:']]",
      summaryPaymentMethod: "//li[span[text()='Payment Method:']]",
      summarySubtotal: "//li[span[text()='Sub Total:']]",
      roomType: "//h5[@class='mb-3']/strong",
      summaryLocation: "p.card-meta"
    };
  }
  async fillGuestDetailsForm(dto) {
    await this.ui.clearAndFill(this.locators.firstName, dto.firstName);
    await this.ui.clearAndFill(this.locators.lastName, dto.lastName);
    await this.ui.clearAndFill(this.locators.email, dto.email);
    await this.ui.clearAndFill(this.locators.phone, dto.phone);
    await this.ui.clearAndFill(this.locators.address, dto.address);
  }
  async clickOnAgreeToTermsCheckbox() {
    const checkbox = this.page.locator(this.locators.agreeTermsCheckbox);
    await checkbox.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(3000);
    await checkbox.click();
  }

  async clickOnConfirmBookingButton() {
    await this.ui.clickElement(this.locators.confirmBtn);
  }

  async getBookingReferenceText() {
    await this.page.locator(this.locators.bookingRef).waitFor({ state: 'visible', timeout: 15000 });
    return (await this.ui.getText(this.locators.bookingRef)).trim();
  }

  async getGuestDetailsErrorText() {
    if (await this.ui.isElementVisible(this.locators.guestDetailsError, 5000)) {
      return (await this.ui.getText(this.locators.guestDetailsError)).trim();
    }
  }

  async getEmailErrorText() {
    return this.ui.getText(this.locators.invalidEmailError);
  }

  async isGuestDetailsErrorVisible() {
    return this.ui.isElementVisible(this.locators.invalidEmailError, 5000);
  }

async getBookingSummary() {
  const [
    hotelName,
    checkIn,
    checkOut,
    roomType,
    price,
    adults,
    children,
    roomsQnt,
    subTotal,
    locations
  ] = await Promise.all([
    this.getTrimmedText(this.locators.summaryHotelName),
    this.getTrimmedText(this.locators.summaryCheckIn),
    this.getTrimmedText(this.locators.summaryCheckOut),
    this.getTrimmedText(this.locators.summaryRoomType),
    this.getTrimmedText(this.locators.summaryPrice),
    this.getTrimmedText(this.locators.summaryAdults),
    this.getTrimmedText(this.locators.summaryChildren),
    this.getTrimmedText(this.locators.summaryRoomsQnt),
    this.getTrimmedText(this.locators.summarySubtotal),
    this.getTrimmedText(this.locators.summaryLocation)
  ]);
  return {
    hotelName,
    checkIn,
    checkOut,
    roomType,
    price,
    adults,
    children,
    roomsQnt,
    subTotal,
    locations
  };
}
async getRoomTypeText() {
  const roomTypes = await this.page.locator(this.locators.roomType).allTextContents();
  return roomTypes[0].trim();
}
  async isDisabledConfirmButtonVisible(timeout = 2000) {
    return this.ui.isElementVisible(this.locators.disabledConfirmBtn, timeout);
  }

}

export default HotelsBookingPage;
