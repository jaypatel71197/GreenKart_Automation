import BasePage from '../base/basePage.js';

class VisaSubmissionPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      firstName: "[name='first_name']",
      lastName: "[name='last_name']",
      email: "[name='email'][placeholder='Email']",
      phone: "[name='phone']",
      numberOfDays: "[name='number_of_days']",
      entryType: "[name='entry_type']",
      visaType: "[name='visa_type']",
      notes: '#notes',
      submitBtn: '#submit',
      submissionFormHeading: "text=Submission Form",
      timeRemainingLabel: "//p[text()='Time Remaining']",
      confirmRegistration: "xpath=//h2/strong[text()='Submitted']",
      registrationMessage: "//p[contains(., 'visa registration number')]"
    };
  }

  async fillVisaApplicationForm(dto) {
    await this.ui.clearAndFill(this.locators.firstName, dto.firstName);
    await this.ui.clearAndFill(this.locators.lastName, dto.lastName);
    await this.ui.clearAndFill(this.locators.email, dto.email);
    await this.ui.clearAndFill(this.locators.phone, dto.phone);
    await this.ui.clearAndFill(this.locators.numberOfDays, String(dto.numberOfDays));
    await this.ui.selectDropdownByText(this.locators.entryType, dto.entryType);
    await this.ui.selectDropdownByText(this.locators.visaType, dto.visaType);
    await this.ui.clearAndFill(this.locators.notes, dto.notes);
  }

  async clickOnSubmitVisaButton() {
    await this.ui.clickElement(this.locators.submitBtn);
  }

  async getSubmissionConfirmationText() {
    await this.page.locator(this.locators.confirmRegistration).waitFor({ state: 'visible', timeout: 15000 });
    return this.getTrimmedText(this.locators.confirmRegistration);
  }

  async isSubmissionFormVisible(timeout = 5000) {
    return this.ui.isElementVisible(this.locators.submissionFormHeading, timeout);
  }

  async isTimeRemainingVisible(timeout = 5000) {
    return this.ui.isElementVisible(this.locators.timeRemainingLabel, timeout);
  }

  async getCurrentSubmissionPath() {
    return this.ui.getCurrentUrl();
  }

  async getRegistrationMessage() {
    const message = await this.getTrimmedText(this.locators.registrationMessage);
    const referenceMatch = message.match(/(\d{6,})/);
    const reference = referenceMatch?.[1];
    return { message, reference };
  }

  async isSubmissionConfirmationVisible(timeout = 2000) {
    return this.ui.isElementVisible(this.locators.confirmRegistration, timeout);
  }
}

export default VisaSubmissionPage;
