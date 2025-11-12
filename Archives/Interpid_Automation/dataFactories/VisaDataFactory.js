// dataFactories/VisaDataFactory.js
import { faker } from '@faker-js/faker';
import VisaDTO from '../dataObjects/visaDTO.js';
import VISA_CONFIGS from '../data/visa.json' assert { type: 'json' };
import USERS from '../data/users.json' assert { type: 'json' };
import AppHelper from '../utils/helpers/uiHelpers.js';

const { getRandomItem, futureDayMonthYearDate } = AppHelper;

const VISA_CONFIG = Object.fromEntries(VISA_CONFIGS.map(entry => [entry.type, entry]));

export default class VisaDataFactory {
  static getData() {
    const dto = new VisaDTO();

    dto.fromCountry = getRandomItem(VISA_CONFIG.countries.countries);
    dto.toCountry = getRandomItem(VISA_CONFIG.countries.countries.filter(country => country !== dto.fromCountry));
    dto.date = futureDayMonthYearDate(VISA_CONFIG.defaults.dateOffsetDays);
    dto.numberOfDays = String(VISA_CONFIG.defaults.numberOfDays);
    dto.entryType = VISA_CONFIG.defaults.entryType;
    dto.visaType = VISA_CONFIG.defaults.visaType;
    dto.firstName = faker.person.firstName();
    dto.lastName = faker.person.lastName();
    dto.email = faker.internet.email().toLowerCase();
    dto.phone = faker.string.numeric(10);
    dto.notes = '';

    return dto;
  }
}
