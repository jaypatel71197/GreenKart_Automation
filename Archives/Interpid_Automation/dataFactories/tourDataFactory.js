import { faker } from '@faker-js/faker';
import TourDTO from '../dataObjects/tourDTO.js';
import TOURS from '../data/tours.json' assert { type: 'json' };
import AppHelper from '../utils/helpers/uiHelpers.js';

const { getRandomItem, futureDayMonthYearDate } = AppHelper;

const TOUR_CONFIG = Object.fromEntries(TOURS.map(entry => [entry.type, entry]));

export default class TourDataFactory {
  static getData() {
    const dto = new TourDTO();

    dto.city = getRandomItem(TOUR_CONFIG.cities?.cities);
    dto.date = futureDayMonthYearDate(TOUR_CONFIG.defaults?.dateOffsetDays ?? 7);
    dto.adults = 1;
    dto.children = 0;
    dto.firstName = faker.person.firstName();
    dto.lastName = faker.person.lastName();
    dto.email = faker.internet.email().toLowerCase();
    dto.phone = faker.string.numeric(10);
    dto.address = faker.location.streetAddress();

    return dto;
  }
}
