import BasePage from '../base/basePage.js';

class HotelsInvoicePage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      reference: 'table thead.bg-light ~ tbody tr th:nth-child(2)',
      hotelName: 'h5.card-title.m-0',
      stayDetailsRow: "//li[contains(@class,'list-group-item')][.//strong[contains(normalize-space(.), 'Checkin')]]",
      travellerNames: "//li[strong[text()='Holder Name:']]",
      paymentStatus: "//p/span[@class='text-danger']",
      bookingStatus: "//p/span[@class='text-success']",
      address: "//tr/th[normalize-space()='Address'][1]/following-sibling::th[1]",
      contactNo: "//tr/th[normalize-space()='Contact'][1]/following-sibling::th[1]",
      email: "//tr/th[strong[normalize-space()='Email']][1]/following-sibling::th[1]",
      roomType: "//li[contains(@class,'list-group-item')][.//strong[contains(normalize-space(.), 'Room Type')]]",
      roomQnt: "//li[contains(@class,'list-group-item')][.//strong[contains(normalize-space(.), 'Room Quantity')]]",
      price: 'strong>h5'
    };
  }

async getInvoiceSummary() {
  const [
    reference,
    hotelName,
    stayDetailsText,
    paymentStatus,
    bookingStatus,
    address,
    contactNo,
    email,
    roomType,
    roomQnt,
    price
  ] = await Promise.all([
    this.getTrimmedText(this.locators.reference),
    this.getTrimmedText(this.locators.hotelName),
    this.getTrimmedText(this.locators.stayDetailsRow),
    this.getTrimmedText(this.locators.paymentStatus),
    this.getTrimmedText(this.locators.bookingStatus),
    this.getTrimmedText(this.locators.address),
    this.getTrimmedText(this.locators.contactNo),
    this.getTrimmedText(this.locators.email),
    this.getTrimmedText(this.locators.roomType),
    this.getTrimmedText(this.locators.roomQnt),
    this.getTrimmedText(this.locators.price)
  ]);

  const normalizedStay = (stayDetailsText).replace(/\s+/g, ' ').trim();
  const stayMatch = normalizedStay.match(/Checkin\s*:??\s*(\d{2}-\d{2}-\d{4}).*Checkout\s*:??\s*(\d{2}-\d{2}-\d{4})/i);
  const checkIn = stayMatch ? stayMatch[1] : '';
  const checkOut = stayMatch ? stayMatch[2] : '';

  const travellers = await this.page.locator(this.locators.travellerNames).allTextContents();

  return {
    reference,
    hotelName,
    checkIn,
    checkOut,
    paymentStatus,
    bookingStatus,
    address,
    contactNo,
    email,
    roomType,
    roomQnt,
    price,
    travellers: travellers.map(name => name.trim()).filter(Boolean)
  };
}
}

export default HotelsInvoicePage;
