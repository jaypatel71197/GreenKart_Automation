import BasePage from '../base/basePage.js';

class ToursInvoicePage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      tourName: 'h5.card-title.m-0',
      paymentStatus: "//p/span[@class='text-danger']",
      bookingStatus: "//p/span[@class='text-success']",
      customerEmail: "//tr/th[strong[normalize-space()='Email']][1]/following-sibling::th[1]",
      customerPhone: "//tr/th[normalize-space()='Contact'][1]/following-sibling::th[1]",
      customerAddress: "//tr/th[normalize-space()='Address'][1]/following-sibling::th[1]",
      price: 'strong>h5'
    };
  }

  async getInvoiceSummary() {
    const [tourName, paymentStatus, bookingStatus, email, phone, address, price] = await Promise.all([
      this.getTrimmedText(this.locators.tourName),
      this.getTrimmedText(this.locators.paymentStatus),
      this.getTrimmedText(this.locators.bookingStatus),
      this.getTrimmedText(this.locators.customerEmail),
      this.getTrimmedText(this.locators.customerPhone),
      this.getTrimmedText(this.locators.customerAddress),
      this.getTrimmedText(this.locators.price)
    ]);

    return {
      tourName,
      paymentStatus,
      bookingStatus,
      price,
      customer: { email, phone, address }
    };
  }
}

export default ToursInvoicePage;
